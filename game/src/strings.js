// כל הטקסטים של הממשק. שמות וטקסט של קלפים נמצאים ב-data/.
DC.str = {
  title:'Dragon Cards', choose:'הדמות שלך', chooseFoe:'היריב', foeLevel:'רמת היריב', levels:{ normal:'רגיל', hard:'קשה' }, start:'התחלה', resume:'המשך משחק', about:'אודות', lvls:'רמות', settings:'הגדרות', gameMenu:'תפריט', rolls:{ me:'הטלות נזק שלי', foe:'הטלות נזק של היריב', full:'מלא', fast:'מהיר', off:'כבוי' }, close:'סגירה',
  mullTitle:'יד פתיחה', mullHint:'נגיעה מסמנת קלפים להחלפה', mullKeep:'להשאיר הכול', mullSwap:n=>n===1?'להחליף קלף אחד':`להחליף ${n} קלפים`,
  first:'התור הראשון שלך', second:n=>`היריב מתחיל. קיבלת קלף נוסף ו-${n} HP`,
  you:'שלך', foe:'היריב', yourTurn:'התור שלך', foeTurn:'תור היריב', end:'סיום תור', log:'יומן',
  move:'Move', moveText:(n,all)=>n<all?`${n===1?'נשארה משבצת אחת':`נשארו ${n} משבצות`}.`:`עד ${n===1?'משבצת אחת':n+' משבצות'}, לא באלכסון.${n>1?' אפשר לזוז, לתקוף, ולהמשיך.':''}`, left:(n,all)=>`${n} מתוך ${all} משבצות`, range:n=>n===1?'צמוד':n>=4?'טווח 4: כל הלוח':`טווח ${n}`, pickCell:'לבחור משבצת', pickZone:'נגיעה בלוח מזיזה את השטח', pickPillar:'נגיעה בעמוד אחר בוחרת אותו', hideHere:half=>half?'אפשר להתחבא: Total Cover או Half Cover':'אפשר להתחבא: Total Cover', trapWarn:n=>`${n}: ‏DEX Save, או בלי Move עד סוף התור שלך`, turnsLeft:(n,mine)=>`נעלם בתחילת ${n===1?'התור הבא':n===2?'התור השני הבא':'התור השלישי הבא'} ${mine?'שלך':'של היריב'}.`, fell:'העמוד נפל',
  stepQ:n=>`אפשר לזוז עד ${n} משבצות`, stepFree:'חינם, בלי Opportunity Attack', stay:'להישאר', dropped:n=>`${n} זורק קלף`,
  sneak:{ name:'Sneak Attack', any:'זמין', near:'זמין, Melee צמוד', used:'נוצל בתור שלך', dis:'Disadvantage חוסם', adv:'צריך צמוד או Advantage', wait:'פעם בתור שלך', add:n=>`Sneak Attack: +${n}d6`, no:{ used:'Sneak Attack כבר נוצל בתור שלך', dis:'בלי Sneak Attack: ‏Disadvantage', adv:'בלי Sneak Attack: צריך Advantage' }, tip:n=>`צריך Melee צמוד או Advantage, בלי Disadvantage. פגיעה מוסיפה ${n}d6. פעם בתור שלך. לא ב-Opportunity Attack.` }, go:'לזוז',
  cell:(x,y)=>`משבצת ${x+1}, ${y+1}`, pillar:'עמוד', pillarText:'חוסם מעבר. כשהקו ליריב עובר במרכז העמוד: Total Cover, אי אפשר לכוון. כשהקו רק חותך את הצד: Half Cover, ‏+2 ל-AC ול-DEX Save. Fireball ושטחים מגיעים גם מאחוריו.', total:'Total Cover', half:'Half Cover', cover:'Half Cover: AC +2', half2:'מחסה: DEX Save +2', blockedBy:'חסום', gain:{ ac:'AC +2', dex:'DEX Save +2' }, savedBy:'המחסה הציל',
  coverTip:{ 1:'Half Cover: ‏+2 ל-AC ול-DEX Save.', 2:'Total Cover: אי אפשר לכוון, משני הצדדים. ל-DEX Save יש +2.' }, oa:'Opportunity Attack', oaWarn:n=>`${n} יקבל Opportunity Attack`, zoneWarn:n=>`תיפגע מ-${n}`,
  oppQ:(n,a)=>`${n} מתרחק ממך. להשתמש ב-Reaction בשביל ${a}?`, oppYes:'לתקוף', oppNo:'לשמור את ה-Reaction',
  cost:{ a:'Action', b:'Bonus Action', m:'Move', r:'Reaction', am:'Action + Move', bm:'Bonus Action + Move', '':'חינם' },
  tip:{ a:'Action: אחד בכל תור.', b:'Bonus Action: אחד בכל תור.', m:n=>`Move: ‏${n===1?'משבצת אחת':n+' משבצות'} בכל תור, לא באלכסון. אפשר לפצל לפני ואחרי התקפה. יציאה ממשבצת צמודה ליריב מפעילה Opportunity Attack.`, r:'Reaction: אחד בין התורות. כשאפשר להגיב, תופיע שאלה.',
    ac:'Armor Class: התקפה צריכה להגיע למספר הזה כדי לפגוע.', hand:'קלפים ביד', conc:'Concentration: לחש ריכוז אחד בכל פעם. נזק עלול לשבור אותו.' },
  concEnd:n=>`יסיים את ${n}`, concSwap:'להחליף ריכוז', concOn:n=>`Concentration: ${n}`,
  play:'לשחק', use:'להשתמש',
  why:{ lvl:n=>`נפתח ברמה ${n}`, a:'ה-Action כבר נוצל', b:'ה-Bonus Action כבר נוצל', m:'ה-Move כבר נוצל', moved:'צריך Move שלם', total:'חסום: עמוד באמצע', stuck:'אין Move בתור הזה', slow:'Slow: ‏Action או Bonus Action', nocover:'צריך Total Cover', nocoverHalf:'צריך Total Cover או Half Cover', needst:'רק אחרי Hide בתור שלך', hasb:'קודם משתמשים ב-Bonus Action', pillar:'אין לידך עמוד שיכול ליפול', far:'היריב מחוץ לטווח', near:'היריב כבר צמוד', line:'אין קו ישר פנוי אל היריב', spot:'אין משבצת פנויה', shade:'אין משבצת עם Total Cover בטווח 2', react:'תופיע שאלה כשאפשר להגיב', used:'כבר נוצל', hasa:'קודם משתמשים ב-Action', wait:'תור היריב' },
  level:'Level Up', lvl:n=>`Level ${n}`, vs:'מול', hit:'פגיעה', miss:'החטאה, 0 נזק', missed:'החטאה', nat20:'Natural 20', crit:'Critical Hit', nat1:'Natural 1', blocked:'נחסם, 0 נזק', image:'פגע בהעתק', imageMiss:'החטיא את ההעתק', lost:n=>`${n} נשבר`, held:'הריכוז החזיק', heldLog:n=>`הריכוז החזיק: ${n}`, sound:'צלילים', cut:n=>`${n} פחות נזק`, surge:'עוד Action', evasion:'Evasion',
  // תוצאה של Save, מנקודת המבט של מי שתקף
  save:{ full:n=>`נזק מלא: ${n}`, half:n=>`חצי נזק: ${n}`, none:'נחסם, 0 נזק', resist:'נחסם', free:n=>`השתחרר מ-${n}`, stay:n=>`עדיין ${n}`, again:'Save חוזר' },
  // המשאב של כל מקצוע, לפי slots.kind
  res:{
    slot:{ name:'Spell Slots', cost:'1 Spell Slot', none:'אין Spell Slot פנוי', full:'כל ה-Spell Slots פנויים', short:'אין Spell Slot', tip:'כל לחש שהוא קלף עולה 1. מקבלים עוד 2 ברמות 3, 5, 7 ו-9, ו-Arcane Recovery ברמה 6 מחזיר 2 שנוצלו.' },
    stamina:{ name:'Stamina', cost:'1 Stamina', none:'אין Stamina פנוי', full:'כל ה-Stamina פנוי', short:'אין Stamina', tip:'קלף מ-Level 3 ומעלה עולה 1, חוץ מ-Potions. מקבלים עוד 1 ברמות 3, 5, 7 ו-9.' } },
  noReact:(c,e)=>e.why==='ac'?`${c.name} לא היה עוצר: ${e.total} מול AC ${e.ac}`:`${c.name} לא הוצע: ${e.why==='crit'?'Critical Hit':e.why==='slot'?DC.str.res[DC.classes[c.cls].slots.kind||'slot'].short:'אין Reaction'}`,
  // למה יש Advantage או Disadvantage
  edge:{ close:'היריב צמוד', metal:'שריון מתכת', target:n=>`המטרה ${n}`, cancel:'מבטלים זה את זה', dice:(d,r)=>`קוביות ${d[0]} ו-${d[1]}, נבחרה ${r}` },
  // ed = {adv,dis} מהמנוע. הטקסט, או '' כשאין סיבה
  edgeText(ed){ if(!ed) return ''; const E=DC.str.edge, one=y=>y.k?E[y.k]:y.on==='foe'&&y.bad?E.target(y.name):y.name, list=l=>[...new Set(l.map(one))].join(', '), a=list(ed.adv), d=list(ed.dis); return a&&d?`Advantage (${a}) ו-Disadvantage (${d}) ${E.cancel}`:a?`Advantage: ${a}`:d?`Disadvantage: ${d}`:''; },
  // טקסט של מצב כתוב מצד מי שהוא עליו. כשזה היריב, ״שלך״ ו״של היריב״ מתחלפים
  whose:(x,foe)=>foe?x.replace(/של היריב|שלך|נגדך|בך|במקומך/g,m=>({'של היריב':'שלך','שלך':'של היריב','נגדך':'נגד היריב','בך':'ביריב','במקומך':'במקום היריב'})[m]):x,
  atkOf:(i,n)=>`התקפה ${i} מתוך ${n}`, moreSlots:(n,l)=>`עוד ${n} ב-Level ${l}`,
  reactQ:{ hit:(t,ac)=>`התקפה פוגעת: ${t} מול AC ${ac}`, damage:n=>`${n} נזק בדרך אליך` }, no:'לא להגיב',
  win:'ניצחון', lose:'הפסד', round:n=>`סבב ${n}`, rounds:n=>`${n} סבבים`, again:'משחק נוסף', swap:'החלפת צד', menu:'למסך הראשי', quit:'יציאה למסך הראשי',
  aboutBody:`<p dir="ltr" lang="en">This work includes material taken from the System Reference Document 5.1 (“SRD 5.1”) by Wizards of the Coast LLC and available at https://dnd.wizards.com/resources/systems-reference-document. The SRD 5.1 is licensed under the Creative Commons Attribution 4.0 International License available at https://creativecommons.org/licenses/by/4.0/legalcode.</p><p dir="ltr" lang="en">This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.</p><p>‏Steady Aim לקוח מ-SRD 5.2.1.</p><p>החומר מה-SRD שונה: מספרים, סוגי פעולה ומשך של לחשים, יכולות וחפצים הותאמו למשחק קלפים.</p><p>5E compatible.</p><p>גופנים: Assistant ו-Frank Ruhl Libre, ברישיון SIL Open Font License 1.1.</p>`,
};
