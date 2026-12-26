// מסע 1: קרבות, פרסים, הכנת קרב ומצב ההתקדמות. בלי DOM, אז גם הבדיקות משתמשות בו כמו המשחק.
// קרב חדש = שורה ב-FIGHTS (foes: איזה מפלצות ואיפה). soon:1 = מופיע במסך ועוד לא משוחק.
(function(){
const FIGHTS=[
  // deck = כל החפיסה. cap = הרמה לא עולה מעליה בקרב הזה
  { id:'goblins', name:'3 Goblins', look:'goblin', teach:'תזוזה, התקפה ו-Bonus Action', cap:1, deck:['heavy','handaxe'],
    // שניים עם Scimitar בשורה השנייה, והקשת בפינה הרחוקה
    foes:(S,E,add)=>{ const open=l=>l.filter(p=>!(S.wall>>p&1)), row=E.shuffle(S,open([4,5,6,7])); for(let i=0;i<2;i++) add('goblin',row[i]??open([1,2,0,3]).find(p=>!S.p.some(q=>q.pos===p))); add('archer',S.p[0].pos%E.W>1?0:3); } },
  // keep = תמיד ביד הפתיחה. foe = דמות שלמה עם חפיסה: רמה, גבול רמה, וחלק מה-HP
  { id:'wizard', name:'Wizard', look:'wizard', teach:'עליית רמה, Reactions ו-Advantage', keep:['brace','slam'], foe:{ cls:'jwizard', lvl:3, cap:10, hp:.9 } },
  { id:'basilisk', name:'Basilisk', teach:'עמודים ומחסה', soon:1 },
  { id:'ogre', name:'Ogre', teach:'הכול ביחד', soon:1 },
];
// רמת הפתיחה לפני כל קרב
const LEVELS=[1,3,5,7];
// אחרי כל קרב בוחרים אחד משלושה. st = מצב קבוע, hp = עוד HP, hand = עוד קלפים ביד הפתיחה
const REWARDS=[
  [ { id:'sword', name:'Longsword +1', icon:'sword', text:'‎+1 לפגיעה ולנזק בכל התקפת נשק.', st:'rSword' }, { id:'hp', name:'עוד 10 HP', icon:'heal', text:'עד סוף המסע.', hp:10 }, { id:'card', name:'עוד קלף ביד הפתיחה', icon:'cards', text:'6 קלפים במקום 5.', hand:1 } ],
  [ { id:'shield', name:'Shield +1', icon:'shield', text:'AC ‎+1.', st:'rShield' }, { id:'wind', name:'Second Wind פעמיים בקרב', icon:'heal', text:'עוד ריפוי אחד בכל קרב.', st:'rWind' }, { id:'boots', name:'Boots of Striding', icon:'leap', text:'Move של 4 משבצות במקום 3.', st:'rBoots' } ],
];
const HERO='fighter';
const reward=id=>REWARDS.flat().find(r=>r.id===id);
const newRun=()=>({ v:DC.version, id:'j1', next:0, got:[], second:1, pick:null, over:0, snap:null });
// מה שהשיפורים נותנים ביחד
const gear=run=>run.got.map(reward).filter(Boolean).reduce((g,r)=>{ g.hp+=r.hp||0; g.hand+=r.hand||0; if(r.st) g.sts.push(r.st); return g; },{ hp:0, hand:0, sts:[] });
// קרב fi: ‏HP מלא, רמת הפתיחה, והשיפורים. השחקן תמיד מתחיל. keep = כמה קלפים ביד הפתיחה אי אפשר להחליף
function create(run,fi,seed,o={}){ const E=DC.engine, R=DC.rules, F=FIGHTS[fi], g=gear(run), keep=F.keep||[];
  const S=E.create({ seed, first:0, cls:F.foe?[HERO,F.foe.cls]:[HERO], stat:o.stat, log:o.log }), P=S.p[0];
  const lift=(Q,l)=>{ const C=DC.classes[Q.cls]; Q.lvl=l; let h=C.hp+C.hpUp*(l-1); for(const x of C.features) if(x.lvl<=l) h+=x.hp||0; Q.max=Q.hp=h; Q.slots=E.slotMax(Q); };
  for(const id of g.sts) P.st.push({ id, n:999, left:0, src:0, dc:0 });
  lift(P,LEVELS[fi]); P.max+=g.hp; P.hp=P.max; if(F.cap) P.cap=F.cap;
  const n=R.handFirst+g.hand, deck=F.deck?[...Array(20)].map((_,i)=>F.deck[i%F.deck.length]):DC.decks[HERO].slice();
  for(const id of keep) deck.splice(deck.indexOf(id),1);
  do E.shuffle(S,deck); while(!E.okHand(keep.concat(deck.slice(-(n-keep.length)))));
  P.hand=keep.concat(deck.splice(-(n-keep.length))); P.deck=deck; P.disc=[];
  if(F.foe){ const Q=S.p[1], all=Q.deck.concat(Q.hand); do E.shuffle(S,all); while(!E.okHand(all.slice(0,R.handFirst))); Q.hand=all.slice(0,R.handFirst); Q.deck=all.slice(R.handFirst);
    lift(Q,F.foe.lvl); Q.cap=F.foe.cap; Q.max=Q.hp=Math.round(Q.max*F.foe.hp); }
  else F.foes(S,E,(cls,pos)=>{ const C=DC.classes[cls]; S.p.push({ cls, side:1, pos, sp:0, mu:0, root:0, lvl:1, hp:C.hp, max:C.hp, deck:[], hand:[], disc:[], a:1,b:1,m:1,r:1, slots:0, used:{}, tused:{}, st:[], conc:null, started:1, cap:1 }); });
  return S; }
// ניצחון בקרב: קודם בוחרים פרס (pick), ורק אז עוברים לקרב הבא
function won(run){ run.snap=null; run.pick=run.next; }
function take(run,id){ if(run.pick===null||!REWARDS[run.pick].some(r=>r.id===id)) return false; run.got.push(id); run.next=run.pick+1; run.pick=null; return true; }
// הפסד: פעם אחת במסע מקבלים הזדמנות שנייה באותו קרב
function lost(run){ run.snap=null; if(run.second>0) run.second--; else run.over=1; }
DC.journey={ FIGHTS, LEVELS, REWARDS, HERO, reward, newRun, gear, create, won, take, lost };
})();
