DC.addClass({
  id:'wizard', name:'Wizard', main:'int',
  hp:43, hpUp:10, ac:14, mods:{ str:-1, dex:4, con:2, int:3, wis:1, cha:0 }, saves:['int','wis'],
  slots:{ start:2 },
  // Opportunity Attack לפי רמה. ברמות 1-2 מקל, ואז Shocking Grasp
  opp:[{ lvl:1, name:'Quarterstaff', basic:1, op:{ op:'atk', kind:'melee', by:'weapon', stat:'str', d:[1,6], mod:1, type:'bludgeoning' } },{ lvl:3, use:'shock' }],
  features:[
    { lvl:1,  id:'fb',    name:'Fire Bolt', icon:'fire', text:'התקפת לחש שתמיד זמינה, לכל הלוח.', use:'firebolt' },
    { lvl:2,  id:'armor', name:'Mage Armor', icon:'shield', text:'AC עולה ל-17.', mod:{ ac:3 } },
    { lvl:3,  id:'sg',    name:'Shocking Grasp', icon:'bolt', text:'התקפת לחש Melee. פגיעה מבטלת ליריב Reaction, אז אפשר להתרחק בלי Opportunity Attack.', use:'shock', slots:2 },
    { lvl:4,  id:'asi4',  name:'INT 18', icon:'star', text:'עוד ‎+1 לפגיעה ול-DC.', mod:{ int:1 } },
    { lvl:5,  id:'can2',  name:'Cantrip Upgrade', icon:'fire', text:'כל Cantrip זורק עוד קוביית נזק.', mod:{ cantrip:1 }, slots:2 },
    { lvl:6,  id:'recF',  name:'Arcane Recovery', icon:'slot', text:'פעם במשחק: מחזיר 2 Spell Slots.', use:'recovery' },
    { lvl:7,  id:'rf',    name:'Ray of Frost', icon:'cold', text:'התקפת לחש שמאטה את היריב במשבצת אחת.', use:'frostray', slots:2 },
    { lvl:8,  id:'asi8',  name:'INT 20', icon:'star', text:'עוד ‎+1 לפגיעה ול-DC.', mod:{ int:1 } },
    { lvl:9,  id:'slot5', name:'5th-level Slots', icon:'slot', text:'עוד 2 Spell Slots.', slots:2 },
    { lvl:10, id:'emp',   name:'Empowered Evocation', icon:'star', text:'לחשי Evocation: עוד ‎+5 נזק.', mod:{ evo:1 } },
  ],
  actions:[
    { id:'firebolt', lvl:1, basic:1, cantrip:1, school:'evo', name:'Fire Bolt', cost:'a', icon:'fire', range:4, text:'Ranged: {d} נזק fire.', ops:[{ op:'atk', kind:'ranged', by:'spell', d:[1,10], mod:1, type:'fire' }] },
    { id:'shock', lvl:3, basic:1, cantrip:1, school:'evo', name:'Shocking Grasp', cost:'a', icon:'bolt', melee:1, range:1, text:'Melee: {d} נזק lightning. בלי Reaction ליריב. Advantage נגד שריון מתכת.', ops:[{ op:'atk', kind:'melee', by:'spell', d:[1,8], mod:1, type:'lightning', advMetal:1, on:[{ op:'st', id:'shocked' }] }] },
    { id:'frostray', lvl:7, basic:1, cantrip:1, school:'evo', name:'Ray of Frost', cost:'a', icon:'cold', range:3, text:'Ranged: {d} נזק cold. ה-Move הבא של היריב קטן במשבצת.', ops:[{ op:'atk', kind:'ranged', by:'spell', d:[1,8], mod:1, type:'cold', on:[{ op:'st', id:'frost' }] }] },
    { id:'recovery', lvl:6, once:1, restore:1, name:'Arcane Recovery', cost:'', icon:'slot', text:'מחזיר 2 Spell Slots שנוצלו. פעם במשחק.', ops:[{ op:'gain', slots:2 }] },
  ],
});
// place = מניחים על הלוח או שולחים משהו אחר (כדור, יד), אז עמוד לא חוסם
// s = Spell Level. כל לחש נזרק ברמה שלו, בלי At Higher Levels, כדי שהמספר על הקלף לא ישתנה
DC.addCards('wizard', [
  { id:'missile', level:1, s:1, school:'evo', name:'Magic Missile', cost:'a', icon:'missile', range:4, text:'{n} חצים שלא מחטיאים: {d} נזק force כל אחד.', ops:[{ op:'auto', count:3, d:[1,4], plus:1, type:'force' }] },
  { id:'shieldspell', level:1, s:1, name:'Shield', cost:'r', icon:'shield', react:{ on:'hit', st:'shield' }, text:'כשפוגעים בך: AC ‎+5 עד תחילת התור הבא שלך.' },
  { id:'thunderwave', level:2, s:1, school:'evo', name:'Thunderwave', cost:'a', icon:'wave', range:1, text:'CON Save: {d} נזק thunder והיריב נהדף 2 משבצות. הצלחה: חצי, בלי הדיפה.', ops:[{ op:'save', stat:'con', d:[3,8], half:1, type:'thunder', fail:[{ op:'push', n:2 }] }] },
  { id:'burning', level:2, s:1, school:'evo', name:'Burning Hands', cost:'a', icon:'fire', range:2, text:'DEX Save: {d} נזק fire. הצלחה: חצי.', ops:[{ op:'save', stat:'dex', d:[5,6], half:1, type:'fire' }] },
  { id:'misty', level:3, s:2, name:'Misty Step', cost:'b', icon:'mist', pick:'tele', range:3, text:'Teleport למשבצת פנויה, בלי Opportunity Attack. משחרר מ-Restrained.', ops:[{ op:'clear', ids:['restrained','frost'] },{ op:'tele' }] },
  { id:'scorching', level:3, s:2, school:'evo', name:'Scorching Ray', cost:'a', icon:'fire', range:4, text:'Ranged, {n} התקפות: {d} נזק fire כל אחת.', ops:[{ op:'atk', kind:'ranged', by:'spell', count:3, d:[2,6], type:'fire' }] },
  { id:'web', level:4, s:2, conc:1, name:'Web', cost:'b', icon:'web', pick:'zone', zone:'web', range:3, text:'קורים על 2×2 משבצות. מי שנמצא שם, נכנס או מסיים שם תור: DEX Save או Restrained.', ops:[{ op:'zone', id:'web' }] },
  { id:'sphere', place:1, level:4, s:2, conc:1, name:'Flaming Sphere', cost:'a', icon:'fire', range:3, text:'בסוף כל תור של היריב: DEX Save, 2d6 נזק fire. ובתורות שלך, ב-Bonus Action, הכדור מתנגש בו.', ops:[{ op:'conc', id:'sphere', who:'self' }] },
  { id:'fireball', place:1, level:5, s:3, school:'evo', name:'Fireball', cost:'a', icon:'fire', range:4, text:'DEX Save: {d} נזק fire. הצלחה: חצי.', ops:[{ op:'save', stat:'dex', d:[8,6], half:1, type:'fire' }] },
  { id:'mirror', level:5, s:2, name:'Mirror Image', cost:'a', icon:'mirror', text:'3 תורות: 3 העתקים שסופגים התקפות במקומך.', ops:[{ op:'st', id:'images', who:'self' }] },
  { id:'vampiric', level:6, s:3, name:'Vampiric Touch', cost:'b', icon:'drain', melee:1, range:1, text:'Melee: {d} נזק necrotic. ריפוי בחצי מהנזק.', ops:[{ op:'atk', kind:'melee', by:'spell', d:[4,6], type:'necrotic', drain:1 }] },
  { id:'slowcard', level:6, s:3, conc:1, name:'Slow', cost:'b', icon:'slow', range:4, text:'WIS Save או: AC ‎−2, Move קטן במשבצת, בלי Reaction, התקפה אחת בתור, Action או Bonus Action.', ops:[{ op:'save', stat:'wis', fail:[{ op:'conc', id:'slow', who:'foe' }] }] },
  { id:'icestorm', place:1, level:7, s:4, school:'evo', name:'Ice Storm', cost:'a', icon:'cold', range:4, text:'DEX Save: {d} נזק. הצלחה: חצי. בכל מקרה, ה-Move הבא של היריב קטן במשבצת.', ops:[{ op:'save', stat:'dex', d:[2,8], d2:[4,6], half:1, type:'cold' },{ op:'st', id:'icy' }] },
  { id:'fireshield', level:7, s:4, school:'evo', name:'Fire Shield', cost:'b', icon:'fire', text:'3 תורות: מי שפוגע בך ב-Melee סופג 2d8 נזק fire.', ops:[{ op:'st', id:'fireshield', who:'self' }] },
  { id:'wall', level:8, s:4, conc:1, school:'evo', name:'Wall of Fire', cost:'a', icon:'fire', pick:'zone', zone:'wall', range:4, text:'3 משבצות ברוחב בוערות. מי שעומד שם עכשיו: DEX Save, 6d8 נזק fire, הצלחה: חצי. מי שנכנס או מסיים שם תור: 6d8.', ops:[{ op:'zone', id:'wall' }] },
  { id:'blight', level:8, s:4, name:'Blight', cost:'a', icon:'drain', range:2, text:'CON Save: {d} נזק necrotic. הצלחה: חצי.', ops:[{ op:'save', stat:'con', d:[8,8], half:1, type:'necrotic' }] },
  { id:'handcard', place:1, level:9, s:5, conc:1, school:'evo', name:'Arcane Hand', cost:'a', icon:'hand', range:4, text:'התקפת לחש: {d} נזק force. בכל תור הבא שוב, ב-Bonus Action.', ops:[{ op:'conc', id:'hand', who:'self' },{ op:'atk', kind:'melee', by:'spell', d:[4,8], type:'force', summon:1 }] },
  { id:'cloudkill', level:9, s:5, conc:1, name:'Cloudkill', cost:'a', icon:'poison', pick:'zone', zone:'cloud', range:4, text:'ענן על 3×3 משבצות. מי שנמצא שם, נכנס או מסיים שם תור: CON Save, 8d8 נזק poison. הצלחה: חצי.', ops:[{ op:'zone', id:'cloud' }] },
  { id:'cone', level:10, s:5, school:'evo', name:'Cone of Cold', cost:'a', icon:'cold', range:3, text:'CON Save: {d} נזק cold. הצלחה: חצי.', ops:[{ op:'save', stat:'con', d:[8,8], half:1, type:'cold' }] },
  { id:'conjure', level:10, s:5, conc:1, name:'Conjure Elemental', cost:'b', icon:'rock', text:'Earth Elemental מכה פעמיים בסוף כל תור שלך: 2d8+5 נזק כל מכה.', ops:[{ op:'conc', id:'elemental', who:'self' }] },
]);
