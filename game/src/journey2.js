// מסע 2: קן הדרקון. קרבות וסיפור, בלי DOM. ההכנה של קרב ומצב ההתקדמות הם של מסע 1 (DC.journey.make, won, lost).
// להוסיף קרב = למלא את השורה שלו ב-FIGHTS: ‏lvl (רמת הפתיחה), pillars ו-at (הלוח והגיבור), foes, ולהוריד את soon.
// name ו-story מוצגים במפה. room = החדר במפה (journey2-ui.js). arena = מראה הלוח (journey2.css). mini = "מיני בוס"
(function(){
const J1=DC.journey;
const SMALL=['heavy','handaxe','brace','potion'], times=(n,l)=>[...Array(n)].flatMap(()=>l);
const FIGHTS=[
  // cap = הרמה לא עולה בקרב הזה. deck = כל החפיסה. keep = תמיד ביד הפתיחה
  { id:'camp', name:'מחנה ה-Kobolds', story:'בלילה Kobolds חטפו את האבן החמה שלקחת מה-Ogre. העקבות נגמרים במחנה שלהם.', room:'pen', look:'kobold', lvl:3, cap:3, deck:SMALL, keep:['handaxe'], win:'Kobolds', tips:['adv','axe'],
    // הגדרות בפינות למטה. בכל אחד מהסידורים ובכל סדר, שלושתם מגיעים אל ה-Fighter כבר בתור הראשון (נבדק ב-partytest.mjs)
    arena:'pen', pillars:[0,1,3,16,19], props:{ 0:'barrel', 1:'barrel', 3:'barrel', 16:'fence', 19:'fence' }, at:13, rev:1,
    STARTS:[[2,4,5],[4,5,6],[4,5,7],[4,5,11],[4,6,11]], foes:(S,E,add)=>{ const L=FIGHTS[0].STARTS; E.shuffle(S,L[Math.floor(E.rnd(S)*L.length)].slice()).forEach(p=>add('kobold',p)); } },
  // קרב לצוות: units ו-join במקום at ו-foes (makeTeam ב-journey.js). after = הרמה של שתי הדמויות אחרי הניצחון. say = מה אומר מי שנכנס
  { id:'ambush', name:'המארב', story:'צל ענק עובר מעל העצים, וה-Kobolds משתחווים לו. ואז הם רואים אותך.', room:'wood', look:'kobold', lvl:3, cap:3, after:4, heroes:['fighter','cleric'], win:'Kobolds', tips:['cleric','faith','down','slots','cover'],
    // הגדרות בצדדים: מכל מקום פתיחה כל Kobold מגיע אל ה-Fighter כבר בתור הראשון (נבדק ב-partytest.mjs)
    arena:'pen', pillars:[15,19,20,24], props:{ 15:'fence', 19:'fence', 20:'fence', 24:'fence' },
    units:[{ cls:'fighter', at:17, deck:times(5,SMALL), keep:['handaxe'] },{ cls:'kobold2', at:[6,7,8,10,14] },{ cls:'kobold2', at:[6,7,8,10,14] }],
    // door = הכניסה של ה-Cleric: מופיע במשבצת הראשונה ברשימה שפנויה ולא צמודה לאויב, בלי ללכת
    // rev = גרסת הקרב. שמירה באמצע קרב עם rev אחר מתחילה אותו מחדש
    rev:4, join:[{ round:2, fill:3, units:[{ cls:'cleric', door:[27,26,28,25,29], deck:times(2,['gbolt','healword','faithcard','cure']), keep:['faithcard'], say:'הפיח על המקדש שלי לא יירד לבד. אני איתך.' },...times(3,[{ cls:'kobold2' }])] }] },
  // bye = מי נשאר אחרי הניצחון ומה הוא אומר, ו-won = הכותרת במקום "ניצחת את". heroes = מי עולה רמה
  { id:'temple', name:'המקדש', story:'הקירות שחורים מפיח. מישהו כאן מתפלל לאש.', room:'temple', look:'fanatic', lvl:4, cap:4, after:5, heroes:['fighter'], won:'המקדש ניצל', rev:1, bye:{ cls:'cleric', say:'יש לי עוד עבודה כאן.' }, tips:['hold','mend','slots','cover'],
    arena:'temple', pillars:[5,9,16,18], props:{ 5:'column', 9:'column', 16:'column', 18:'column' },
    units:[{ cls:'fighter', at:22, deck:times(4,[...SMALL,'net','javelins']) },{ cls:'armor', at:12 },{ cls:'cleric', at:26, deck:times(2,['gbolt','healword','faithcard','cure','command','rebuke','inflict','spiritcard']) },{ cls:'fanatic', at:[1,2,3] }] },
  // המיני בוס. wait = הקובייה השנייה, שמופיעה רק כשהראשונה מתפצלת
  { id:'tunnels', name:'המנהרות', story:'הדרך להר עוברת מתחתיו. משהו נקי מדי מחכה בחושך.', room:'tunnel', mini:1, look:'cube', lvl:5, cap:5, after:6, heroes:['fighter','rogue'], won:'הדרך להר פתוחה', rev:3, tips:['rogue','sneak','inside'],
    arena:'tunnel', pillars:[8,11,18,21], props:{ 8:'spike', 11:'spike', 18:'spike', 21:'spike' },
    units:[{ cls:'fighter', at:22, deck:[...times(4,[...SMALL,'net','javelins']),...times(2,['flametongue','heroism'])] },{ cls:'cube', at:7 },{ cls:'cubelet', wait:1 }],
    join:[{ round:2, units:[{ cls:'rogue', deck:times(2,['bolt','trip','hitrun','shadowstep']), say:'באתי רק בשביל הזהב. טוב, כמעט רק.' }] }] },
  // party = מי מצויר במפה כשזה הקרב הבא
  { id:'lair', name:'הקן', story:'ביצים שבורות ועצמות שרופות. מי שנולד כאן לא גדל לבד.', room:'lair', party:['fighter','rogue'], look:'wyrmling', lvl:6, cap:6, after:7, heroes:['fighter','rogue'], won:'הקן ריק', rev:1, bye:{ cls:'wizard', say:'כן, זה אני, מהפעם ההיא. שילמו לי להביא את האבן, ועכשיו אני רוצה לתקן.' }, tips:['breath','song'],
    arena:'lair', pillars:[8,11,18,21], props:{ 8:'egg', 11:'rock', 18:'egg', 21:'rock' },
    units:[{ cls:'fighter', at:22, deck:[...times(4,[...SMALL,'net','javelins']),...times(2,['flametongue','heroism','spellguard','throw'])] },{ cls:'rogue', at:26, deck:times(2,['bolt','trip','hitrun','shadowstep','help','serpent','caltropsC','uncanny']) },{ cls:'wyrmling', at:7 },{ cls:'harpy', at:[1,2,3] }] },
  // הדרקון. pick = מי שאפשר לבחור לצוות, ו-seats = המקומות של שני הנבחרים לפי הסדר כאן (cast). ‏winch = העמודים שהם כננות (פתוחות רק כשהוא באוויר). ‏Wizard בכוונה בלי קלפי אש. מה הוחלף בחפיסות כי לא עושה כלום מולו: reports/journey2-0.22.md
  { id:'cinderwing', name:'Cinderwing', story:'האבן שלך מוטלת בין טפריו. הוא פוקח עין.', room:'peak', look:'cinderwing', lvl:7, cap:7, after:7, seats:[28,26], rev:2, tips:['glow','winch','rage'],
    arena:'lair', pillars:[10,14,21,23], winch:[10,14], props:{ 10:'winch', 14:'winch', 21:'egg', 23:'rock' },
    units:[{ cls:'fighter', at:17, deck:[...times(4,[...SMALL,'slam','javelins']),...times(2,['flametongue','heroism','spellguard','throw','leapcard','thrower'])] },{ cls:'rogue', pick:1, deck:times(2,['bolt','powder','hitrun','shadowstep','help','serpent','steady','uncanny','pinning','smokebottle']) },
      { cls:'wizard', pick:1, deck:[...times(4,['missile']),...times(2,['shieldspell','misty','mirror','vampiric','icestorm','thunderwave'])] },
      { cls:'cleric', pick:1, deck:times(2,['gbolt','faithcard','healword','cure','rebuke','inflict','spiritcard','macesmite','guardcard','jlightning']) },{ cls:'cinderwing', at:2 }],
    join:[{ ph:2, call:'kobolds', units:times(2,[{ cls:'kobold3' }]) }] },
];
// הצוות לקרב עם seats: ה-Fighter ושניים מתוך MATES. ‏run.team = לפי סדר הבחירה, אז מחליפים את מי שנבחר ראשון. בלי בחירה: שני הראשונים
const PICK=FIGHTS.find(F=>F.seats), MATES=PICK.units.filter(u=>u.pick).map(u=>u.cls), teamOk=t=>Array.isArray(t)&&t.length===2&&t[0]!==t[1]&&t.every(c=>MATES.includes(c)), teamOf=run=>teamOk(run?.team)?run.team:MATES.slice(0,2);
// הקרב כמו שהוא עם הצוות הזה: units, ‏heroes ו-party. קרב בלי בחירה חוזר כמו שהוא
const cast=(F,run)=>{ if(!F.seats) return F; let k=0; const t=teamOf(run), units=F.units.flatMap(u=>!u.pick?[u]:t.includes(u.cls)?[{ ...u, at:F.seats[k++] }]:[]), heroes=units.map(u=>u.cls).filter(c=>c===J1.HERO||t.includes(c)); return { ...F, units, heroes, party:heroes }; };
const J={ FIGHTS, MATES, teamOk, teamOf, cast, get LEVELS(){ return FIGHTS.map(f=>f.lvl); }, HERO:J1.HERO, won:J1.won, lost:J1.lost,
  newRun:()=>({ ...J1.newRun(), id:'j2' }) };
J.create=(run,fi,seed,o)=>J1.make(J,run,fi,seed,o);
// האם ההתקפה ש-w יכול לעשות מהמקום שלו עכשיו נגד t תהיה באמת ב-Advantage (אחרי ביטול מול Disadvantage). הכלל עצמו רק ב-edgeWhy
J.adv=(S,E,w,t)=>{ const P=S.p[w], T=S.p[t], K=DC.classes[P.cls]; if(P.hp<=0||T.hp<=0) return false; const d=E.dist(P.pos,T.pos), a=K.actions.find(x=>x.attack&&x.lvl<=P.lvl&&x.range>=d&&(d===1||!x.melee)); if(!a||d>1&&E.aim(S,w,a,t)) return false;
  const op=a.ops.find(o=>o.op==='strike'||o.op==='atk'); return E.edge(S,w,t,op.op==='strike'?E.strikeOp(P):op)>0; };
DC.journey2=J;
})();
