// Cleric. sub:'life' = שייך ל-Life Domain ולא למקצוע: 2 יכולות, פעולה אחת ו-5 קלפים.
// סאבקלאס אחר יחליף בדיוק את אלה, והמנוע לא מכיר את הסימון (נבדק ב-clerictest.mjs).
// burn = הקלף יוצא מהמשחק אחרי השימוש. cap = הריפוי נעצר בחלק הזה של ה-HP המקסימלי. healer, holy, deathWard: כללים במנוע
DC.addClass({
  id:'cleric', name:'Cleric', sub:{ id:'life', name:'Life Domain' }, main:'wis', metal:1, speed:2,
  hp:48, hpUp:8, ac:19, mods:{ str:3, dex:0, con:3, int:0, wis:3, cha:1 }, saves:['wis','cha'],
  slots:{ start:2, note:'Pearl of Power מחזיר 2 שנוצלו, ו-Divine Intervention מחזיר 1.' },
  copies:{ gbolt:2 },
  opp:[{ lvl:1, use:'mace' }],
  features:[
    { lvl:1,  id:'sflame', name:'Sacred Flame', icon:'sun', text:'DEX Save, טווח 3: נזק radiant. ‏Half Cover לא עוזר ליריב. צמוד יש גם Mace.', use:'sacred' },
    { lvl:2,  id:'presF',  sub:'life', name:'Preserve Life', icon:'heal', text:'Action, פעם במשחק: ריפוי 3 לכל רמה שלך, עד חצי מה-HP.', use:'preserve' },
    { lvl:3,  id:'disciple', sub:'life', name:'Disciple of Life', icon:'hands', text:'כל לחש ריפוי שלך: עוד 2 + רמת הלחש.', mod:{ healer:1 }, slots:2 },
    { lvl:4,  id:'asi4',   name:'WIS 18', icon:'star', text:'עוד ‎+1 לפגיעה, לנזק, לריפוי, ל-WIS Save ול-DC של הלחשים. לא ל-Mace.', mod:{ wis:1 } },
    { lvl:5,  id:'can2',   name:'Cantrip Upgrade', icon:'sun', text:'Sacred Flame זורק עוד קוביית נזק.', mod:{ cantrip:1 }, slots:2 },
    { lvl:6,  id:'blessed', name:'Blessed Strikes', icon:'mace', text:'פגיעת נשק: עוד 2d8 נזק. פעם בתור שלך, לא ב-Opportunity Attack.', mod:{ holy:2 } },
    { lvl:7,  id:'sparkF', name:'Divine Spark', icon:'dawn', text:'Bonus Action, פעם במשחק: ‏CON Save, ‏4d8 + WIS נזק radiant. הצלחה: חצי.', use:'spark', slots:2 },
    { lvl:8,  id:'asi8',   name:'WIS 20', icon:'star', text:'עוד ‎+1 לפגיעה, לנזק, לריפוי, ל-WIS Save ול-DC של הלחשים. לא ל-Mace.', mod:{ wis:1 } },
    { lvl:9,  id:'slot5',  name:'5th-level Slots', icon:'slot', text:'עוד 2 Spell Slots.', slots:2 },
    { lvl:10, id:'divineF', name:'Divine Intervention', icon:'speed', text:'צריך שה-Action נוצל. מקבלים עוד Action ו-Spell Slot אחד. פעם במשחק.', use:'intervene' },
  ],
  actions:[
    { id:'sacred', lvl:1, basic:1, cantrip:1, name:'Sacred Flame', cost:'a', icon:'sun', range:3, text:'DEX Save: {d} נזק radiant. הצלחה: 0. ‏Half Cover לא עוזר ליריב.', ops:[{ op:'save', stat:'dex', d:[1,8], mod:1, type:'radiant', summon:1 }] },
    { id:'mace', lvl:1, basic:1, name:'Mace', cost:'a', icon:'mace', melee:1, range:1, text:'Melee: {d} נזק.', ops:[{ op:'atk', kind:'melee', by:'weapon', stat:'str', d:[1,6], mod:1, type:'bludgeoning' }] },
    { id:'preserve', sub:'life', lvl:2, once:1, name:'Preserve Life', cost:'a', icon:'heal', text:'ריפוי {h}, עד חצי מה-HP. פעם במשחק.', ops:[{ op:'heal', d:[0,1], lvl:3, cap:.5 }] },
    { id:'spark', lvl:7, once:1, name:'Divine Spark', cost:'b', icon:'dawn', range:3, text:'CON Save: {d} נזק radiant. הצלחה: חצי. פעם במשחק.', ops:[{ op:'save', stat:'con', d:[4,8], mod:1, half:1, type:'radiant' }] },
    { id:'intervene', lvl:10, once:1, needsUsed:'a', name:'Divine Intervention', cost:'', icon:'speed', text:'צריך שה-Action נוצל. מקבלים עוד Action ו-Spell Slot אחד. פעם במשחק.', ops:[{ op:'gain', a:1, slots:1 }] },
  ],
});
DC.addCards('cleric', [
  { id:'gbolt', level:1, s:1, name:'Guiding Bolt', cost:'a', icon:'beam', range:4, text:'Ranged: {d} נזק radiant. פגיעה: Advantage להתקפות נגד היריב עד סוף התור הבא שלך.', ops:[{ op:'atk', kind:'ranged', by:'spell', d:[4,6], type:'radiant', on:[{ op:'st', id:'lit' }] }] },
  { id:'faithcard', level:1, s:1, conc:1, name:'Shield of Faith', cost:'b', icon:'aegis', text:'AC ‎+2 כל עוד הריכוז נמשך.', ops:[{ op:'conc', id:'faith', who:'self' }] },
  { id:'command', level:2, s:1, name:'Command', cost:'b', icon:'voice', range:3, text:'WIS Save. כישלון: Prone עד תחילת התור הבא של היריב, ובלי Move עד סוף אותו תור.', ops:[{ op:'save', stat:'wis', fail:[{ op:'st', id:'prone' },{ op:'st', id:'halt' }] }] },
  { id:'rebuke', level:2, s:1, name:'Radiant Rebuke', cost:'r', icon:'hand', range:2, react:{ on:'damage', after:[{ op:'save', stat:'dex', d:[4,8], half:1, type:'radiant' }] }, text:'Reaction. אחרי שנפגעת מיריב בטווח: DEX Save, {d} נזק radiant. הצלחה: חצי.' },
  { id:'spiritcard', place:1, level:3, s:2, name:'Spiritual Weapon', cost:'b', icon:'hammer', range:3, text:'התקפת לחש: {d} נזק force. ושוב ב-Bonus Action, בכל אחד מ-2 התורות הבאים שלך.', ops:[{ op:'st', id:'spirit', who:'self' },{ op:'atk', kind:'melee', by:'spell', d:[2,6], mod:1, type:'force', summon:1 }] },
  { id:'inflict', level:3, s:1, name:'Inflict Wounds', cost:'a', icon:'drain', melee:1, range:1, text:'התקפת לחש Melee: {d} נזק necrotic.', ops:[{ op:'atk', kind:'melee', by:'spell', d:[4,10], type:'necrotic' }] },
  { id:'macesmite', level:4, name:'Mace of Smiting', cost:'a', icon:'mace', melee:1, range:1, text:'Melee, ‎+2 לפגיעה: {d} נזק. ‏Critical Hit: עוד הטלה של 2d6.', ops:[{ op:'atk', kind:'melee', by:'weapon', stat:'str', hit:2, d:[3,8], mod:1, plus:1, critDice:[2,6], type:'bludgeoning' }] },
  { id:'guardcard', level:5, s:3, conc:1, name:'Spirit Guardians', cost:'a', icon:'spirits', text:'כל תור של היריב שנגמר כשהוא צמוד אליך: WIS Save, ‏3d8 נזק radiant. הצלחה: חצי. כל עוד הריכוז נמשך.', ops:[{ op:'conc', id:'guardians', who:'self' }] },
  { id:'pearl', level:5, restore:1, name:'Pearl of Power', cost:'b', icon:'pearl', text:'מחזיר 2 Spell Slots שנוצלו.', ops:[{ op:'gain', slots:2 }] },
  { id:'jlightning', level:6, name:'Javelin of Lightning', cost:'a', icon:'bolt', range:4, text:'DC 15 DEX Save: {d} נזק lightning. הצלחה: חצי.', ops:[{ op:'save', stat:'dex', dc:15, d:[7,6], half:1, type:'lightning' }] },
  { id:'dawnburst', level:6, s:3, name:'Dawnburst', cost:'a', icon:'dawn', range:1, text:'CON Save: {d} נזק radiant. כישלון: גם Blinded עד סוף התור הבא של היריב. הצלחה: חצי נזק.', ops:[{ op:'save', stat:'con', d:[4,8], half:1, type:'radiant', fail:[{ op:'st', id:'blinded' }] }] },
  { id:'flamestrike', place:1, level:8, s:5, name:'Flame Strike', cost:'a', icon:'fire', range:3, text:'DEX Save: {d} נזק fire ו-radiant. הצלחה: חצי.', ops:[{ op:'save', stat:'dex', d:[4,6], d2:[4,6], half:1, type:'radiant' }] },
  { id:'plague', level:9, s:5, conc:1, name:'Insect Plague', cost:'a', icon:'locust', pick:'zone', zone:'locusts', range:4, text:'נחיל על 3×3 משבצות. מי שעומד שם עכשיו, נכנס או מסיים שם תור, גם אתה: CON Save, ‏4d10 נזק piercing. הצלחה: חצי. פעם אחת בכל תור. כל עוד הריכוז נמשך.', ops:[{ op:'zone', id:'locusts' }] },
  { id:'finaldawn', level:10, s:5, name:'Final Dawn', cost:'a', icon:'sun', range:3, text:'CON Save: {d} נזק radiant. כישלון: גם Blinded עד סוף התור הבא של היריב. הצלחה: חצי נזק.', ops:[{ op:'save', stat:'con', d:[6,8], half:1, type:'radiant', fail:[{ op:'st', id:'blinded' }] }] },
  // Life Domain
  { id:'healword', sub:'life', level:1, s:1, burn:1, name:'Healing Word', cost:'b', icon:'heal', text:'ריפוי {h}, עד חצי מה-HP. אחרי השימוש הקלף יוצא מהמשחק.', ops:[{ op:'heal', d:[2,4], mod:1, cap:.5 }] },
  { id:'cure', sub:'life', level:2, s:1, burn:1, name:'Cure Wounds', cost:'a', icon:'hands', text:'ריפוי {h}, עד חצי מה-HP. אחרי השימוש הקלף יוצא מהמשחק.', ops:[{ op:'heal', d:[2,8], mod:1, cap:.5 }] },
  { id:'wardcard', sub:'life', level:7, s:4, burn:1, name:'Death Ward', cost:'b', icon:'ward', text:'פעם אחת: נזק שמוריד אותך ל-0 משאיר לך 1 HP. אחרי השימוש הקלף יוצא מהמשחק.', ops:[{ op:'st', id:'deathward', who:'self' }] },
  { id:'guardian', sub:'life', level:7, s:4, name:'Guardian of Faith', cost:'a', icon:'guardian', pick:'zone', zone:'guardian', range:2, text:'שומר על 2×2 משבצות, עד תחילת התור השלישי הבא שלך. יריב שעומד שם עכשיו, נכנס או מסיים שם תור: DEX Save, ‏2d8 נזק radiant. הצלחה: חצי. פעם אחת בכל תור. נעלם אחרי 60 נזק בסך הכול.', ops:[{ op:'trap', id:'guardian' }] },
  { id:'masscure', sub:'life', level:9, s:5, burn:1, name:'Mass Cure Wounds', cost:'a', icon:'chalice', text:'ריפוי {h}, עד חצי מה-HP. אחרי השימוש הקלף יוצא מהמשחק.', ops:[{ op:'heal', d:[5,8], mod:1, cap:.5 }] },
]);
