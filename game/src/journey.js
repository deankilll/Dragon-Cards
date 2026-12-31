// מסע 1: קרבות, פרסים, הכנת קרב ומצב ההתקדמות. בלי DOM, אז גם הבדיקות משתמשות בו כמו המשחק.
// קרב חדש = שורה ב-FIGHTS (foes: איזה מפלצות ואיפה). soon:1 = מופיע במסך ועוד לא משוחק.
(function(){
// בוס: בפינה שמול השחקן
const corner=cls=>(S,E,add)=>add(cls,E.W-1-S.p[0].pos%E.W);
const FIGHTS=[
  // deck = כל החפיסה. cap = הרמה לא עולה מעליה בקרב הזה
  { id:'goblins', name:'3 Goblins', look:'goblin', teach:'תזוזה, התקפה ו-Bonus Action', cap:1, deck:['heavy','handaxe'],
    // שניים עם Scimitar בשורה השנייה, והקשת בפינה הרחוקה
    foes:(S,E,add)=>{ const open=l=>l.filter(p=>!(S.wall>>p&1)), row=E.shuffle(S,open([4,5,6,7])); for(let i=0;i<2;i++) add('goblin',row[i]??open([1,2,0,3]).find(p=>!S.p.some(q=>q.pos===p))); add('archer',S.p[0].pos%E.W>1?0:3); } },
  // keep = תמיד ביד הפתיחה. foe = דמות שלמה עם חפיסה: רמה, גבול רמה, וחלק מה-HP
  // askOpp: בפעם הראשונה שהיריב מתרחק ממך, השאלה על Opportunity Attack נשאלת גם בלי קלף Reaction ביד
  { id:'wizard', name:'Wizard', look:'wizard', teach:'Opportunity Attack ו-Stamina', keep:['brace','slam'], askOpp:1, foe:{ cls:'jwizard', lvl:3, cap:10, hp:.8 } },
  { id:'basilisk', name:'Basilisk', teach:'עמודים ומחסה', look:'basilisk', foes:corner('basilisk') },
  { id:'ogre', name:'Ogre', teach:'הכול ביחד', look:'ogre', foes:corner('ogre') },
];
// סידורי העמודים של מסע 1. קבועים כאן, כדי שהמסע לא ישתנה כשמחליפים זירות ב-1 נגד 1
const LAYOUTS=[[5,9,10,14],[6,9,10,13],[4,6,13,15],[5,7,12,14]];
// רמת הפתיחה לפני כל קרב
const LEVELS=[1,3,5,7];
// אחרי כל קרב בוחרים אחד משלושה. st = מצב קבוע, hp = עוד HP, hand = עוד קלפים ביד הפתיחה
const REWARDS=[
  [ { id:'sword', name:'Longsword +1', icon:'sword', text:'‎+1 לפגיעה ולנזק בכל התקפת נשק.', st:'rSword' }, { id:'hp', name:'עוד 10 HP', icon:'heal', text:'עד סוף המסע.', hp:10 }, { id:'card', name:'עוד קלף ביד הפתיחה', icon:'cards', text:'6 קלפים במקום 5.', hand:1 } ],
  [ { id:'shield', name:'Shield +1', icon:'shield', text:'AC ‎+1.', st:'rShield' }, { id:'wind', name:'Second Wind פעמיים בקרב', icon:'heal', text:'עוד ריפוי אחד בכל קרב.', st:'rWind' }, { id:'boots', name:'Boots of Striding', icon:'leap', text:'Move של 4 משבצות במקום 3.', st:'rBoots' } ],
];
const HERO='fighter';
const reward=id=>REWARDS.flat().find(r=>r.id===id);
const newRun=()=>({ v:DC.version, id:'j1', next:0, got:[], pick:null, snap:null });
// מה שהשיפורים נותנים ביחד. כשהבחירה כבויה, גם מה שנבחר בעבר לא נחשב
const gear=run=>(DC.journey.PICK?run.got:[]).map(reward).filter(Boolean).reduce((g,r)=>{ g.hp+=r.hp||0; g.hand+=r.hand||0; if(r.st) g.sts.push(r.st); return g; },{ hp:0, hand:0, sts:[] });
// קרב fi: ‏HP מלא, רמת הפתיחה, והשיפורים. השחקן תמיד מתחיל. keep = כמה קלפים ביד הפתיחה אי אפשר להחליף
const create=(run,fi,seed,o)=>make(DC.journey,run,fi,seed,o);
// J = המסע (הקרבות, הרמות והסידורים שלו). גם מסע 2 נבנה מכאן. pillars, at על קרב = לוח קבוע והמקום של הגיבור
// קרב לצוות (F.units): הלוח, החוקים והנתונים של 2 נגד 2. דמות = { cls, at, lvl, cap, deck, keep }. ‏at מערך = אחת המשבצות, באקראי. מפלצת (monster) = צד 1.
// join = [{ round, units }] = מי שנכנס באמצע. ‏ph במקום round = בסוף התור שבו הדרקון הגיע לשלב הזה, ו-call = ההודעה בכניסה (strings.js). deck = כל החפיסה, בדיוק כמו שהיא כתובה, ומתערבבת מחדש כשנגמרת
function makeTeam(J,run,fi,seed,o){ const D=DC.duo, E=D.engine, R=D.rules, F=J.cast(J.FIGHTS[fi],run), T={ rng:seed|0 }, used=new Set();
  const unit=u=>{ const K=D.classes[u.cls], pos=Array.isArray(u.at)?E.shuffle(T,u.at.slice()).find(p=>!used.has(p)):u.at, P=E.blank(u.cls,K.monster?1:0,pos??-1); used.add(pos); if(u.wait){ P.hp=0; P.gone=1; } // שמורה לפיצול: עוד לא על הלוח
    if(K.monster){ P.cap=1; return P; }
    const l=u.lvl??F.lvl, keep=u.keep||[], deck=(u.deck||D.decks[u.cls]).slice(), n=R.handFirst-keep.length; P.lvl=l; P.cap=u.cap??F.cap; if(u.door) P.door=u.door; P.max=P.hp=K.hp+K.hpUp*(l-1)+K.features.reduce((h,x)=>h+(x.lvl<=l&&x.hp||0),0); P.slots=E.slotMax(P);
    for(const id of keep) deck.splice(deck.indexOf(id),1); do E.shuffle(T,deck); while(!E.okHand(keep.concat(deck.slice(-n)))); P.hand=keep.concat(deck.splice(-n)); P.deck=deck; return P; };
  const units=F.units.map(unit), join=(F.join||[]).map(j=>({ round:j.round, fill:j.fill, ph:j.ph, call:j.call, units:j.units.map(unit) }));
  return E.create({ seed:T.rng, units, join, pillars:F.pillars, winch:F.winch, stat:o.stat, log:o.log }); }
function make(J,run,fi,seed,o={}){ if(J.FIGHTS[fi].units) return makeTeam(J,run,fi,seed,o); const E=DC.engine, R=DC.rules, F=J.FIGHTS[fi], g=gear(run), keep=F.keep||[];
  const S=E.create({ seed, first:0, layouts:J.LAYOUTS, cls:F.foe?[HERO,F.foe.cls]:[HERO], stat:o.stat, log:o.log, ...(o.lesson?{ pillars:LESSON.pillars }:F.pillars?{ pillars:F.pillars.slice() }:{}) }), P=S.p[0]; if(F.at!==undefined) P.pos=F.at;
  const lift=(Q,l)=>{ const C=DC.classes[Q.cls]; Q.lvl=l; let h=C.hp+C.hpUp*(l-1); for(const x of C.features) if(x.lvl<=l) h+=x.hp||0; Q.max=Q.hp=h; Q.slots=E.slotMax(Q); };
  for(const id of g.sts) P.st.push({ id, n:999, left:0, src:0, dc:0 });
  lift(P,J.LEVELS[fi]); P.max+=g.hp; P.hp=P.max; if(F.cap) P.cap=F.cap;
  const n=R.handFirst+g.hand, deck=F.deck?[...Array(20)].map((_,i)=>F.deck[i%F.deck.length]):DC.decks[HERO].slice();
  for(const id of keep) deck.splice(deck.indexOf(id),1);
  do E.shuffle(S,deck); while(!E.okHand(keep.concat(deck.slice(-(n-keep.length)))));
  P.hand=keep.concat(deck.splice(-(n-keep.length))); P.deck=deck; P.disc=[];
  if(F.foe){ const Q=S.p[1], all=Q.deck.concat(Q.hand); do E.shuffle(S,all); while(!E.okHand(all.slice(0,R.handFirst))); Q.hand=all.slice(0,R.handFirst); Q.deck=all.slice(R.handFirst);
    lift(Q,F.foe.lvl); Q.cap=F.foe.cap; Q.max=Q.hp=Math.round(Q.max*F.foe.hp); }
  else F.foes(S,E,(cls,pos)=>{ const C=DC.classes[cls]; S.p.push({ cls, side:1, pos, sp:0, mu:0, root:0, lvl:1, hp:C.hp, max:C.hp, deck:[], hand:[], disc:[], a:1,b:1,m:1,r:1, slots:0, used:{}, tused:{}, st:[], conc:null, started:1, cap:1 }); });
  if(F.askOpp) S.askOpp=0;
  if(o.lesson) script(S);
  return S; }
// ---------- השיעור של קרב 1 ----------
// תורות 1-3 קבועים: לוח, מקומות, יד, שליפות, קוביות ומהלכי ה-Goblins. ‏S.les.i = השלב, ונשמר עם הקרב. מתור 4 הכול רגיל
// v = גרסת התסריט. שמירה באמצע שיעור עם תסריט אחר לא ממשיכה (journey-ui.js), כי השלבים והלוח לא מתאימים
// הלוח: כל Goblin בפינה אחרת (S.p[1] ב-3, ‏S.p[2] ב-0, הקשת S.p[3] ב-16). הגיבור הולך 19 > 7 > 10 > 9
// בכל תור כל Goblin שחי עושה משהו שרואים: תוקף, יורה או מתקרב (go: לאן, לפי סבב ומספר הדמות)
const LESSON={ v:3, pillars:[2,5,14,17], hero:19, foes:[3,0,16], hand:['handaxe','heavy'], draws:['heavy','handaxe','heavy'],
  // t = הטקסט לפני הבחירה, then = אחרי שבחרו ונשאר ללחוץ על המטרה. new = מה נפתח לפני השלב (אנימציה)
  // a = הפעולה היחידה שפתוחה. any = כמה פעולות לבחירה, על אותה מטרה
  steps:[
    { r:1, t:'eco', info:1 },
    { r:1, t:'go', then:'square', new:'move', a:{ k:'m', to:7 } },
    { r:1, t:'sword', then:'odds', new:'sword', a:{ k:'x', id:'sword', t:1 } },
    { r:1, t:'end', a:{ k:'e' } },
    { r:2, t:'wind', then:'self', new:'wind', a:{ k:'x', id:'wind' } },
    { r:2, t:'heavy', then:'hit', new:'hand', a:{ k:'c', id:'heavy', t:1 } },
    { r:2, t:'steps', then:'square', a:{ k:'m', to:10 } },
    { r:2, t:'end', a:{ k:'e' } },
    { r:3, t:'axe', then:'bow', new:'handaxe', a:{ k:'c', id:'handaxe', t:3 } },
    { r:3, t:'near', then:'square', a:{ k:'m', to:9 } },
    { r:3, t:'any', then:'hit', any:[{ k:'x', id:'sword', t:2 },{ k:'c', id:'heavy', t:2 }] },
    { r:3, t:'end', a:{ k:'e' } },
    { r:4, t:'yours', new:'charge', open:1 },
  ],
  // הקוביות של הפעולה שלי, לפי הסבב. ‏d20 ואז הנזק. בסבב 3 אף Goblin לא נופל, כדי שיישאר קרב
  dice:{ 1:{ sword:[15,4] }, 2:{ wind:[10], heavy:[15,2,2] }, 3:{ handaxe:[15,2], sword:[15,2], heavy:[15,1,2] } },
  // סבב 1: הצמוד פוגע ב-7 והקשת ב-6, בלי Critical Hit. בשאר כולם מחטיאים
  foe:{ 1:{ cut:[15,5], bow:[15,4] } },
  go:{ 1:{ 2:4 }, 2:{ 2:8 } } };
function script(S){ const P=S.p[0]; P.pos=LESSON.hero; LESSON.foes.forEach((p,i)=>S.p[i+1].pos=p); P.hand=LESSON.hand.slice(); P.deck=[...Array(12)].map((_,i)=>i%2?'heavy':'handaxe').concat(LESSON.draws.slice().reverse()); S.les={ i:0, v:LESSON.v }; }
const scripted=S=>!!S.les&&S.round<=3;
// תור של Goblin בשיעור: מתקדם לפי go, ואז מי שצמוד תוקף והקשת יורה
function* goblinScript(S,E){ const w=S.turn, t=E.foe(S,w), to=LESSON.go[S.round]?.[w]; if(to!==undefined&&E.moves(S,w).some(m=>m.to===to)) yield { k:'m', to };
  const near=E.dist(S.p[w].pos,S.p[t].pos)===1, id=near?'cut':S.p[w].cls==='archer'?'bow':null;
  if(!id||E.blocked(S,w,E.defOf(S.p[w],{k:'x',id}),t)) return; S.fix=(LESSON.foe[S.round]?.[id]||[2,2]).slice(); yield { k:'x', id, t }; delete S.fix; }
// ניצחון בקרב. כשיש בחירת פרס (PICK) קודם בוחרים (pick), ורק אז עוברים לקרב הבא
function won(run){ run.snap=null; if(DC.journey.PICK) run.pick=run.next; else run.next++; }
function take(run,id){ if(run.pick===null||!REWARDS[run.pick].some(r=>r.id===id)) return false; run.got.push(id); run.next=run.pick+1; run.pick=null; return true; }
// הפסד: אותו קרב מתחיל מחדש, כמה פעמים שרוצים
function lost(run){ run.snap=null; }
DC.journey={ FIGHTS, LAYOUTS, LEVELS, REWARDS, HERO, reward, newRun, gear, create, make, won, take, lost, LESSON, scripted, goblinScript, PICK:0 };
})();
