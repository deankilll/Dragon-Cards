// מסע 2: קן הדרקון. קרבות וסיפור, בלי DOM. ההכנה של קרב ומצב ההתקדמות הם של מסע 1 (DC.journey.make, won, lost).
// להוסיף קרב = למלא את השורה שלו ב-FIGHTS: ‏lvl (רמת הפתיחה), pillars ו-at (הלוח והגיבור), foes, ולהוריד את soon.
// name ו-story מוצגים במפה. room = החדר במפה (journey2-ui.js). arena = מראה הלוח (journey2.css). mini = "מיני בוס"
(function(){
const J1=DC.journey;
const SMALL=['heavy','handaxe','brace','potion'], times=(n,l)=>[...Array(n)].flatMap(()=>l);
const FIGHTS=[
  // cap = הרמה לא עולה בקרב הזה. deck = כל החפיסה. keep = תמיד ביד הפתיחה
  { id:'camp', name:'מחנה ה-Kobolds', story:'בלילה Kobolds חטפו את האבן החמה שלקחת מה-Ogre. העקבות נגמרים במחנה שלהם.', room:'pen', look:'kobold', lvl:3, cap:3, deck:SMALL, keep:['handaxe'], win:'Kobolds', tips:['adv','axe'],
    arena:'pen', pillars:[0,1,3,8,11], props:{ 0:'barrel', 1:'barrel', 3:'barrel', 8:'fence', 11:'fence' }, at:13,
    foes:(S,E,add)=>E.shuffle(S,[2,4,5,6,7]).slice(0,3).forEach(p=>add('kobold',p)) },
  // קרב לצוות: units ו-join במקום at ו-foes (makeTeam ב-journey.js). after = הרמה של שתי הדמויות אחרי הניצחון. say = מה אומר מי שנכנס
  { id:'ambush', name:'המארב', story:'צל ענק עובר מעל העצים, וה-Kobolds משתחווים לו. ואז הם רואים אותך.', room:'wood', look:'kobold', lvl:3, cap:3, after:4, heroes:['fighter','cleric'], win:'Kobolds', tips:['cleric','down'],
    arena:'pen', pillars:[1,8,14,20], props:{ 1:'fence', 8:'fence', 14:'fence', 20:'fence' },
    units:[{ cls:'fighter', at:17, deck:times(5,SMALL), keep:['handaxe'] },{ cls:'kobold2', at:[2,5,6,9] },{ cls:'kobold2', at:[2,5,6,9] }],
    join:[{ round:3, units:[{ cls:'cleric', at:25, deck:times(2,['gbolt','healword','faithcard','cure']), say:'הפיח על המקדש שלי לא יירד לבד. אני איתך.' },{ cls:'kobold2', at:12 },{ cls:'kobold2', at:22 }] }] },
  { id:'temple', name:'המקדש', room:'temple', soon:1 },
  { id:'tunnels', name:'המנהרות', room:'tunnel', mini:1, soon:1 },
  { id:'lair', name:'הקן', room:'lair', soon:1 },
  { id:'cinderwing', name:'Cinderwing', room:'peak', soon:1 },
];
const J={ FIGHTS, get LEVELS(){ return FIGHTS.map(f=>f.lvl); }, HERO:J1.HERO, won:J1.won, lost:J1.lost,
  newRun:()=>({ ...J1.newRun(), id:'j2' }) };
J.create=(run,fi,seed,o)=>J1.make(J,run,fi,seed,o);
// האם ההתקפה ש-w יכול לעשות מהמקום שלו עכשיו נגד t תהיה באמת ב-Advantage (אחרי ביטול מול Disadvantage). הכלל עצמו רק ב-edgeWhy
J.adv=(S,E,w,t)=>{ const P=S.p[w], T=S.p[t], K=DC.classes[P.cls]; if(P.hp<=0||T.hp<=0) return false; const d=E.dist(P.pos,T.pos), a=K.actions.find(x=>x.attack&&x.lvl<=P.lvl&&x.range>=d&&(d===1||!x.melee)); if(!a||d>1&&E.cover(S,P.pos,T.pos)===2) return false;
  const op=a.ops.find(o=>o.op==='strike'||o.op==='atk'); return E.edge(S,w,t,op.op==='strike'?E.strikeOp(P):op)>0; };
DC.journey2=J;
})();
