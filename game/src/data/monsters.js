// המפלצות של המסע, והמצבים של השיפורים. monster:1 = לא מופיע ב-1 נגד 1. לא ב-ORDER: ‏build.mjs ובדיקות המסע טוענים בנפרד.
// brain = התור של מפלצת: generator של פעולות ({k:'m'|'c'|'x',...}). כל פעולה מתבצעת לפני שהבאה נבחרת, אז היא רואה את המצב החדש.
// מהלך מסומן (Ogre, ‏Basilisk): ‏op ‏mark מסמן משבצות, ו-fall מפעיל אותן בתור הבא. שטח עם warn:1 הוא סימון בלבד. ‏harm = כמה שחקן מחשב נזהר לעמוד שם (journeysim.mjs).
// boss:1 = דמות גדולה על הלוח. pose = תנוחה לפי מצב. ‏look של שטח = האפקט של הסימון, fall = האפקט של המכה. המספרים של הבוסים כוונו ב-journeysim.mjs (reports/journey-0.14.md)
(function(){
const { classes, decks }=DC;
// כמה צעדים ממשבצת a עד שצמודים ל-b, מסביב לעמודים ולדמויות
function steps(S,E,w,a,b){ let occ=S.wall; S.p.forEach((Q,i)=>{ if(i!==w&&Q.hp>0&&!E.air(Q)) occ|=E.maskOf(Q); }); const seen=new Set([a]); let cur=[a]; for(let k=0;k<20;k++){ if(cur.some(p=>E.dist(p,b)===1)) return k; const nx=[]; for(const p of cur) for(const q of E.STEP[p]) if(!seen.has(q)&&!(occ>>q&1)){ seen.add(q); nx.push(q); } cur=nx; if(!cur.length) break; } return 20+E.dist(a,b); }
// ה-Move שמקרב הכי הרבה, או null
function approach(S,E,w,t){ const P=S.p[w], T=S.p[t]; if(E.dist(P.pos,T.pos)===1) return null; let b=null, bv=steps(S,E,w,P.pos,T.pos); for(const m of E.moves(S,w)){ const v=steps(S,E,w,m.to,T.pos)+m.n*.01; if(v<bv){ bv=v; b=m.to; } } return b; }
const can=(S,E,w,id,t)=>S.over===null&&S.p[w].hp>0&&!E.blocked(S,w,E.defOf(S.p[w],{k:'x',id}),t);
function* cutBrain(S,E){ const w=S.turn, t=E.foe(S,w), m=approach(S,E,w,t); if(m!==null) yield { k:'m', to:m }; if(can(S,E,w,'cut',t)) yield { k:'x', id:'cut', t }; }
// הקשת: צמוד = Nimble Escape והתרחקות. אחר כך יורה ממקום שרואה את השחקן, הכי רחוק שאפשר. כשאין מאיפה לירות, מתקרב: אף תור לא ריק
function* bowBrain(S,E){ const w=S.turn, t=E.foe(S,w), P=S.p[w], T=S.p[t].pos, near=E.dist(P.pos,T)===1; if(near&&can(S,E,w,'nimble')) yield { k:'x', id:'nimble' };
  const val=p=>(E.cover(S,p,T)<2?10:0)+(E.dist(p,T)>1?5:0)+E.dist(p,T); let b=null, bv=val(P.pos)+(near?0:4); for(const m of E.moves(S,w)){ const v=val(m.to); if(v>bv){ bv=v; b=m.to; } }
  if(b===null&&!near&&E.cover(S,P.pos,T)===2) b=approach(S,E,w,t)??E.moves(S,w)[0]?.to??null; if(b!==null) yield { k:'m', to:b };
  if(S.over!==null||P.hp<=0) return; if(E.dist(P.pos,T)===1){ if(can(S,E,w,'cut',t)) yield { k:'x', id:'cut', t }; } else if(can(S,E,w,'bow',t)) yield { k:'x', id:'bow', t }; }
// לאן ה-Wizard מתרחק כשצמודים אליו: ב-Move, עד 2 משבצות מהשחקן, לא מאחורי Total Cover ולא דרך שטח מסוכן. עדיף עם Half Cover ובדרך קצרה
function retreat(S,E,w,t){ const P=S.p[w], T=S.p[t].pos; if(E.dist(P.pos,T)!==1) return null;
  const L=E.moves(S,w).filter(m=>E.dist(m.to,T)===2&&E.cover(S,m.to,T)<2&&!E.moveZones(S,w,m).length).sort((a,b)=>E.cover(S,b.to,T)-E.cover(S,a.to,T)||a.n-b.n); return L.length?L[0].to:null; }
// ה-Wizard של המסע: היריב הרגיל, אבל בלי להסתתר מאחורי עמוד ובלי לברוח (נשאר עד 2 משבצות). צמוד (ולא יותר מתור אחד מתוך שניים): Shocking Grasp אם יש, מתרחק בהליכה, ולא חוזר באותו תור. בפעם הראשונה בלי Shocking Grasp, כדי שתופיע השאלה על Opportunity Attack
function* wizBrain(S,E){ const w=S.turn, P=S.p[w]; let fled=0; const to=(P.fledR===undefined||S.round-P.fledR>1)?retreat(S,E,w,E.foe(S,w)):null, T=E.foe(S,w); if(to!==null) P.fledR=S.round;
  if(to!==null&&S.askOpp!==0&&E.legal(S,w).some(a=>a.id==='shock')) yield { k:'x', id:'shock', t:T };
  if(to!==null&&S.over===null&&P.hp>0){ fled=1; yield { k:'m', to }; }
  for(let i=0;i<12&&S.over===null&&P.hp>0;i++){ const me=S.p[E.foe(S,w)].pos; let act=null;
    for(let k=0;k<2;k++){ const a=DC.ai.normal(S,w); if(!a||a.k==='e') break; const moved=a.k==='m'||a.to!==undefined&&E.defOf(P,a).pick!=='zone';
      if(moved&&(E.cover(S,a.to,me)===2||E.dist(a.to,me)>Math.max(1,Math.min(2,E.dist(P.pos,me)))||fled&&E.dist(a.to,me)===1)){ if(a.k!=='m') break; P.m=0; P.root=1; continue; } act=a; break; }
    if(!act) return; yield act; } }

const base={ monster:1, hpUp:0, features:[], saves:[] };
const goblin=(id,bow)=>DC.addClass({ ...base, id, name:'Goblin', main:'dex', speed:2, hp:12, ac:13, mods:{ str:-1, dex:2, con:0, int:0, wis:-1, cha:-1 }, weapon:{ name:'Scimitar', d:[1,6], plus:0, type:'slashing' }, opp:[{ lvl:1, use:'cut' }],
  actions:[ { id:'cut', lvl:1, basic:1, attack:1, name:'Scimitar', cost:'a', melee:1, range:1, ops:[{ op:'strike' }] },
    ...(bow?[{ id:'bow', lvl:1, basic:1, attack:1, name:'Shortbow', cost:'a', range:4, ops:[{ op:'atk', kind:'ranged', by:'weapon', d:[1,6], mod:1, plus:0, type:'piercing' }] }]:[]),
    { id:'nimble', lvl:1, name:'Nimble Escape', cost:'b', ops:[{ op:'st', id:'disengage', who:'self' }] } ],
  brain:bow?bowBrain:cutBrain, ...(bow?{ bow:1 }:{}), look:bow?'archer':'goblin' });
goblin('goblin',0); goblin('archer',1);
// ---------- מסע 2 ----------
// Kobold: ‏Pack Tactics (המפתח pack ב-engine.js). מחפש משבצת שממנה תהיה לו Advantage: צמוד יחד עם חבר, או זריקה כשחבר כבר צמוד. נזהר מ-Opportunity Attack
// כמה גיבורים: כל משבצת נבדקת מול כולם, ועדיף מי שקרוב ליפול ומי שחבר כבר צמוד אליו. עם גיבור אחד זו אותה החלטה בדיוק כמו קודם
function* packBrain(S,E){ const w=S.turn, P=S.p[w], F=E.foesOf(S,w), many=F.length>1, near=t=>S.p.filter((Q,i)=>i!==w&&Q.side===P.side&&Q.hp>0&&E.close(S,i,t)).length, by=F.map(near), like=F.map(t=>many?8*(1-S.p[t].hp/S.p[t].max)+(S.p[t].hp<=14?6:0)+(20-E.AC(S.p[t]))*.5:0);
  const one=(p,k)=>{ const T=S.p[F[k]], d=E.dist(p,T.pos), v=d===1?(by[k]?30:20):d===2&&E.cover(S,p,T.pos)<2&&E.inLine(S,w,p,T.pos)<0?(by[k]?24:12):0; return v&&v+like[k]; }, val=p=>Math.max(...F.map((_,k)=>one(p,k)));
  let b=null, bv=val(P.pos)+.5; for(const m of E.moves(S,w)){ const v=val(m.to)-(m.oa?15:0)-m.n*.01; if(v>bv){ bv=v; b=m.to; } }
  // אין מאיפה לתקוף: מתקרב
  if(b===null&&!val(P.pos)) b=approach(S,E,w,E.foe(S,w)); if(b!==null) yield { k:'m', to:b };
  if(S.over!==null||P.hp<=0) return; const at=F.map((t,k)=>({ t, v:one(P.pos,k) })).filter(x=>S.p[x.t].hp>0).sort((x,y)=>y.v-x.v)[0]; if(!at) return; const t=at.t, id=E.dist(P.pos,S.p[t].pos)===1?'dagger':'toss'; if(can(S,E,w,id,t)) yield { k:'x', id, t }; }
// plus:7 = הנזק כוון ב-journeysim.mjs j2 (עם 1d4+2 בלבד השחקן מנצח ב-100%)
DC.addClass({ ...base, id:'kobold', name:'Kobold', look:'kobold', main:'dex', speed:2, hp:12, ac:13, mods:{ str:-2, dex:2, con:-1, int:-1, wis:-2, cha:-1 }, weapon:{ name:'Dagger', d:[1,4], plus:7, type:'piercing' }, opp:[{ lvl:1, use:'dagger' }],
  features:[{ lvl:1, id:'pack', name:'Pack Tactics', icon:'swords', text:'Advantage בהתקפה כש-Kobold אחר צמוד למטרה.', mod:{ pack:1 } }],
  actions:[ { id:'dagger', lvl:1, basic:1, attack:1, name:'Dagger', icon:'dagger', cost:'a', melee:1, range:1, ops:[{ op:'strike' }] },
    { id:'toss', lvl:1, basic:1, attack:1, clear:1, shot:'dagger', name:'Dagger (זריקה)', icon:'dagger', cost:'a', range:2, ops:[{ op:'atk', kind:'ranged', by:'weapon', d:[1,4], mod:1, plus:7, type:'piercing' }] } ],
  brain:packBrain });
// אותו Kobold עם מספרים משלו, כדי שכוונון בקרב אחד לא ישנה אחר: kobold2 = המארב (קרב 2), ‏kobold3 = אלה שנכנסים כש-Cinderwing ממריא (קרב 6). ‏mob = בלי אריח בשורת הדמויות ובצדדים, רק HP על הלוח
for(const [id,plus,o] of [['kobold2',15],['kobold3',8,{ mob:1 }]]){ const K=classes.kobold; DC.addClass({ ...K, ...o, id, hp:20, weapon:{ ...K.weapon, plus }, actions:K.actions.map(a=>a.id==='toss'?{ ...a, ops:[{ ...a.ops[0], plus }] }:a) }); }
// ---------- המקדש (מסע 2, קרב 3). המספרים כוונו ב-journeysim.mjs j2 fights=3. תור של אויב אחד, גם כשהכול פוגע, מוריד בממוצע עד שליש מ-75 HP (נבדק ב-partytest.mjs) ----------
// Animated Armor: עומד בין ה-Fanatic לגיבורים, לכל היותר 2 משבצות ממנו, או 3 אם משם הוא צמוד לגיבור ויכול לתקוף, ותוקף מי שצמוד. קודם מי שהגיע ל-Fanatic. בלי Fanatic הוא רודף
const allyOf=(S,w,cls)=>S.p.findIndex((Q,i)=>i!==w&&Q.cls===cls&&Q.hp>0), foesNear=(S,E,w,p)=>E.foesOf(S,w).filter(t=>E.dist(p,S.p[t].pos)===1);
function* armorBrain(S,E){ const w=S.turn, P=S.p[w], G=allyOf(S,w,'fanatic'), F=E.foesOf(S,w), prey=t=>(G>=0&&E.dist(S.p[t].pos,S.p[G].pos)===1?6:0)+4*(1-S.p[t].hp/S.p[t].max);
  const val=p=>{ const l=foesNear(S,E,w,p); let v=l.length?20+Math.max(...l.map(prey)):0; const f=Math.min(...F.map(t=>E.dist(p,S.p[t].pos))); if(G<0) return v-f*2; const g=S.p[G].pos, d=E.dist(p,g); return v-(d===3&&l.length?10:d>2?(d-2)*30:0)-f*.6+(F.some(t=>E.inLine(S,G,g,S.p[t].pos)===w)&&p===P.pos?1:0); };
  let b=null, bv=val(P.pos)+.1; for(const m of E.moves(S,w)){ const v=val(m.to)-(m.oa?4:0); if(v>bv){ bv=v; b=m.to; } } if(b===null&&G<0) b=approach(S,E,w,E.foe(S,w)); if(b!==null) yield { k:'m', to:b };
  if(S.over!==null||P.hp<=0) return; const t=foesNear(S,E,w,P.pos).sort((x,y)=>prey(y)-prey(x))[0]; if(t!==undefined&&can(S,E,w,'slam',t)) yield { k:'x', id:'slam', t }; }
// Cultist Fanatic: נשאר מאחורי ה-Armor ורחוק מהגיבורים, מתקן את ה-Armor ב-Bonus Action, ומטיל Hold Person על גיבור אחד כשהוא לא מרוכז (לכל היותר פעם בשני סבבים). mends = כמה תיקונים בקרב. used.hold = הסבב של ההטלה האחרונה
function* fanBrain(S,E){ const w=S.turn, P=S.p[w], A=allyOf(S,w,'armor'), F=E.foesOf(S,w), hurt=A>=0&&S.p[A].max-S.p[A].hp>=8;
  const val=p=>{ let v=0, best=0; for(const t of F){ const q=S.p[t].pos, d=E.dist(p,q); if(d===1) v-=12; else if(d===2) v-=1.5; if(d<=3&&E.cover(S,p,q)<2) best=8; if(A>=0&&E.inLine(S,w,p,q)===A) v+=3; } if(A>=0){ const d=E.dist(p,S.p[A].pos); v+=d<=3&&E.cover(S,p,S.p[A].pos)<2?(hurt?6:2):0; if(d>2) v-=d-2; } return v+best; };
  let b=null, bv=val(P.pos)+.5; for(const m of E.moves(S,w)){ const v=val(m.to)-(m.oa?9:0)-m.n*.05; if(v>bv){ bv=v; b=m.to; } } if(b!==null) yield { k:'m', to:b };
  if(S.over!==null||P.hp<=0) return; if(hurt&&(P.used.mended||0)<classes.fanatic.mends&&can(S,E,w,'mend',A)){ P.used.mended=(P.used.mended||0)+1; yield { k:'x', id:'mend', t:A }; if(S.over!==null) return; }
  const last=P.used.hold; if(!P.conc&&(last===undefined||S.round-last>=2)){ const t=F.filter(t=>E.dist(P.pos,S.p[t].pos)>1&&can(S,E,w,'hold',t)).sort((x,y)=>E.saveBonus(S.p[x],'wis')-E.saveBonus(S.p[y],'wis'))[0]; if(t!==undefined){ P.used.hold=S.round; yield { k:'x', id:'hold', t }; return; } }
  const weak=l=>l.sort((x,y)=>S.p[x].hp/S.p[x].max-S.p[y].hp/S.p[y].max)[0], t=weak(foesNear(S,E,w,P.pos))??weak(F.filter(t=>can(S,E,w,'flame',t))); if(t===undefined) return; const id=E.dist(P.pos,S.p[t].pos)===1?'fang':'flame'; if(can(S,E,w,id,t)) yield { k:'x', id, t }; }
DC.addClass({ ...base, id:'armor', name:'Animated Armor', look:'armor', main:'str', metal:1, speed:1, hp:36, ac:17, mods:{ str:4, dex:-1, con:1, int:-5, wis:-4, cha:-5 }, weapon:{ name:'Slam', d:[2,6], plus:5, type:'bludgeoning' }, opp:[{ lvl:1, use:'slam' }],
  actions:[{ id:'slam', lvl:1, basic:1, attack:1, name:'Slam', icon:'fist', cost:'a', melee:1, range:1, ops:[{ op:'strike', count:2 }] }], brain:armorBrain });
DC.addClass({ ...base, id:'fanatic', name:'Cultist Fanatic', look:'fanatic', main:'wis', speed:2, mends:4, hp:42, ac:13, mods:{ str:0, dex:2, con:1, int:0, wis:3, cha:2 }, weapon:{ name:'Dagger', d:[1,4], plus:10, type:'piercing' }, opp:[{ lvl:1, use:'fang' }],
  actions:[ { id:'fang', lvl:1, basic:1, attack:1, name:'Dagger', icon:'dagger', cost:'a', melee:1, range:1, ops:[{ op:'strike', count:2 }] },
    { id:'flame', lvl:1, basic:1, name:'Sacred Flame', icon:'sun', cost:'a', range:3, ops:[{ op:'save', stat:'dex', d:[2,8], plus:16, type:'radiant', summon:1 }] },
    { id:'hold', lvl:1, conc:1, name:'Hold Person', icon:'conc', cost:'a', range:3, ops:[{ op:'save', stat:'wis', fail:[{ op:'conc', id:'held', who:'foe' }] }] },
    { id:'mend', lvl:1, aid:1, name:'Mending', icon:'heal', cost:'b', range:3, ops:[{ op:'heal', d:[2,8], plus:4, who:'target' }] } ], brain:fanBrain });
const held={ name:'Hold Person', icon:'conc', bad:1, noMove:1, endSave:'wis', look:'bind', worth:7, text:'בלי Move. ‏WIS Save מוצלח בסוף התור משחרר, וגם נזק ששובר את הריכוז של ה-Fanatic.' };
DC.statuses.held=held; if(DC.duo) DC.duo.statuses.held=held;
// ---------- המנהרות (מסע 2, קרב 4) ----------
// Gelatinous Cube: זוחלת אל הקרוב ומכה מקרוב. ‏engulf = בסוף הסבב הזה בולעת את הקרוב, תמיד (המצב st). ‏split = בחצי HP הופכת לשתיים מסוג into. הכללים ב-engine.js. מי שבלוע לא מטרה שלה. המספרים כוונו ב-journeysim.mjs j2 fights=4
function* cubeBrain(S,E){ const w=S.turn, F=()=>E.foesOf(S,w).filter(t=>!E.within(S.p[t])), one=()=>F().sort((x,y)=>E.dist(S.p[w].pos,S.p[x].pos)-E.dist(S.p[w].pos,S.p[y].pos)||S.p[x].hp-S.p[y].hp)[0]; let t=one(); if(t===undefined) return;
  const m=approach(S,E,w,t); if(m!==null) yield { k:'m', to:m }; t=one(); if(t!==undefined&&can(S,E,w,'pseudo',t)) yield { k:'x', id:'pseudo', t }; }
const CUBE={ str:5, dex:-4, con:5, int:-5, wis:-2, cha:-5 };
const cube=(id,o)=>DC.addClass({ ...base, id, name:'Gelatinous Cube', main:'str', ac:6, mods:CUBE, opp:[{ lvl:1, use:'pseudo' }], actions:[{ id:'pseudo', lvl:1, basic:1, attack:1, name:'Pseudopod', icon:'fist', cost:'a', melee:1, range:1, ops:[{ op:'strike' }] }], brain:cubeBrain, ...o });
cube('cube',{ short:'Cube', boss:1, look:'cube', speed:2, hp:258, mods:{ ...CUBE, str:1 }, weapon:{ name:'Pseudopod', d:[3,6], plus:30, type:'acid' }, engulf:{ round:1, st:'engulfed' }, split:{ into:'cubelet' } });
cube('cubelet',{ name:'Cube', look:'cubelet', speed:2, hp:103, mods:{ ...CUBE, str:2 }, weapon:{ name:'Pseudopod', d:[2,6], plus:22, type:'acid' } });
const engulfed={ name:'בלוע', icon:'cube', bad:1, inside:1, noMove:1, startHurt:{ d:[1,6], plus:8, type:'acid' }, worth:0, text:'בתוך הקובייה. בלי Move, ו-1d6+8 נזק acid בתחילת כל תור שלך. אפשר לתקוף אותה מבפנים.', more:'בחצי HP היא מתפצלת ומשחררת אותך.' };
DC.statuses.engulfed=engulfed; if(DC.duo) DC.duo.statuses.engulfed=engulfed;
// קרבות צוות של מסע רצים עם סט הנתונים של 2 נגד 2, שהועתק לפני הקובץ הזה
if(DC.duo) for(const id of ['kobold','kobold2','kobold3','armor','fanatic','cube','cubelet']){ DC.duo.classes[id]=classes[id]; DC.duo.decks[id]=[]; }
// ---------- בוסים ----------
const X=p=>p%4, Y=p=>p>>2, at=(x,y)=>x>=0&&x<4&&y>=0&&y<5?y*4+x:-1, mine=(S,w,id)=>S.zones.find(z=>z.src===w&&z.id===id);
// אפשר לצאת מהסימון m ב-Move אחד? מהלך שאין איך להתחמק ממנו לא מסומן
function exit(S,E,t,m){ let occ=S.wall; for(const Q of S.p) if(Q.hp>0&&!E.air(Q)) occ|=E.maskOf(Q); let cur=[S.p[t].pos]; const seen=new Set(cur), n=E.baseSpeed(S.p[t]); if(!(m>>cur[0]&1)) return true; for(let k=0;k<n;k++){ const nx=[]; for(const p of cur) for(const q of E.STEP[p]) if(!seen.has(q)&&!(occ>>q&1)){ seen.add(q); if(!(m>>q&1)) return true; nx.push(q); } cur=nx; } return false; }
// לאן t מגיע מ-from בעד n משבצות, כשהדמויות האחרות והעמודים חוסמים. משבצת -> כמה צעדים
function walk(S,E,t,from,n){ let occ=S.wall; S.p.forEach((Q,i)=>{ if(i!==t&&Q.hp>0) occ|=1<<Q.pos; }); const d=new Map([[from,0]]); let cur=[from]; for(let k=1;k<=n;k++){ const nx=[]; for(const p of cur) for(const q of E.STEP[p]) if(!d.has(q)&&!(occ>>q&1)){ d.set(q,k); nx.push(q); } cur=nx; } return d; }
// אפשר להגיע לדמות b, לתקוף אותה מקרוב, ולגמור מחוץ לסימון m? עם n משבצות. near = האם בכלל אפשר להגיע אליה
function hitLeave(S,E,t,b,m,n){ const reach=1+E.sum(S.p[t],'reach'); let near=0; for(const [q,d] of walk(S,E,t,S.p[t].pos,n)) if(E.dist(q,S.p[b].pos)<=reach){ near=1; for(const r of walk(S,E,t,q,n-d).keys()) if(!(m>>r&1)) return { near, ok:1 }; } return { near, ok:0 }; }
// כמה משבצות יהיו לשחקן בתור הבא שלו (קימה מ-Prone עולה)
const nextMove=(E,P)=>Math.max(0,E.baseSpeed(P)-E.sum(P,'stand'));
// סימון הוגן: אפשר לצאת ממנו, ומי שיכול להגיע לבוס יכול גם לתקוף ואז לצאת. אין לבוס Opportunity Attack כשהוא מתכונן (noReact)
function fair(S,E,w,m){ const t=E.foe(S,w); if(!m||!exit(S,E,t,m)) return false; const x=hitLeave(S,E,t,w,m,nextMove(E,S.p[t])); return x.ok||!x.near; }
// המבט: כל משבצת עד 2 שאין לפניה עמוד. כשזה לא הוגן: רק עד 1, ועוד המשבצת של השחקן אם הוא בטווח
function gazeCells(S,w,E){ const a=S.p[w].pos, of=r=>{ let m=0; for(let p=0;p<E.N;p++) if(p!==a&&!(S.wall>>p&1)&&E.dist(a,p)<=r&&E.cover(S,a,p)<2) m|=1<<p; return m; }, m=of(2), n=of(1), me=m&1<<S.p[E.foe(S,w)].pos; return [m,n|me,n].find(x=>fair(S,E,w,x))||0; }
// המכה: מלבן של 3 על 2 לפני ה-Ogre. רק סימון הוגן, ומהם: מה שמכסה את השחקן, ואז הכי הרבה משבצות. כשאין, גם שורה אחת צמודה
function smashCells(S,w,E){ const a=S.p[w].pos, t=S.p[E.foe(S,w)].pos; let best=0,bv=-1; const add=(m,v)=>{ if(v>bv&&fair(S,E,w,m)){ bv=v; best=m; } };
  for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){ let m=0,n=0, row=0; for(let k=1;k<=2;k++) for(let j=-1;j<=1;j++){ const q=at(X(a)+dx*k+dy*j,Y(a)+dy*k+dx*j); if(q>=0&&!(S.wall>>q&1)){ m|=1<<q; n++; if(k===1) row|=1<<q; } } const has=m>>t&1;
    // המלבן כולו, ואם הוא לא הוגן: השורה הצמודה, עם המשבצת של השחקן כשהמלבן מגיע אליו
    add(m,n+(has?20:0)); add(row|(has?1<<t:0),(has?19:-.5)+n/10); } return best; }
DC.monsters={ hitLeave, exit };
Object.assign(DC.statuses,{
  ready:{ name:'מתכונן', icon:'up', noReact:1, pose:'up', n:999, worth:0, text:'בלי Reaction עד המכה הגדולה.' },
  stuck:{ name:'Stuck', icon:'hammer', bad:1, foeAdv:1, pose:'down', at:'start', worth:0, text:'הנשק תקוע ברצפה. התקפות נגדך ב-Advantage עד תחילת התור הבא שלך.' },
  stone:{ name:'Petrifying Gaze', icon:'eye', bad:1, noMove:1, look:'psychic', pose:'stone', n:1, worth:6, text:'הרגליים קפואות כמו אבן. אין Move בתור הבא שלך.' } });
Object.assign(DC.zones,{
  smash:{ name:'Smash', icon:'hammer', warn:1, look:'mark', fall:'quake', harm:40, worth:0, text:'כאן תרד המכה אחרי התור שלך.' },
  gaze:{ name:'Petrifying Gaze', icon:'eye', warn:1, look:'mark', fall:'psychic', harm:32, worth:0, text:'כאן יגיע המבט אחרי התור שלך. עמוד חוסם אותו.' } });
// ---------- הקן (מסע 2, קרב 5). המספרים כוונו ב-journeysim.mjs j2 fights=5 ----------
// סדר התורות: Fighter, ‏Rogue, ‏Wyrmling, ‏Harpy. לכן מי שהשיר מושך אל תוך הסימון תמיד משחק לפני שהאש נופלת
const warned=S=>S.zones.reduce((m,z)=>m|(DC.duo.zones[z.id].warn?z.cells:0),0), pullEnd=(S,E,w,t)=>E.shovePath(S,w,t,2,1).at(-1)??S.p[t].pos;
// Luring Song: מצב בריכוז על גיבור אחד. נמשך כשנכשל ב-Save, ושוב בתור הבא של Harpy אם השיר עוד מחזיק (reel). used.song = הסבב של השיר האחרון
function* songBrain(S,E){ const w=S.turn, P=S.p[w], F=()=>E.foesOf(S,w), sing=P.used.song===undefined||S.round-P.used.song>=2, near=()=>F().filter(t=>E.dist(P.pos,S.p[t].pos)===1);
  if(!sing){ const t=F().find(t=>S.p[t].st.some(s=>s.id==='lured'&&s.src===w)); if(t!==undefined&&can(S,E,w,'reel',t)&&safePull(S,E,w,t)) yield { k:'x', id:'reel', t }; if(S.over!==null) return; }
  if(sing||!near().length){ // כשהיא שרה: מקום שממנו השיר מושך אל תוך האש שווה יותר
    const lure=p=>{ if(!sing||!warned(S)) return 0; const G=E.clone(S); G.p[w].pos=p; return F().some(t=>!(warned(S)>>S.p[t].pos&1)&&E.dist(p,S.p[t].pos)<=4&&E.dist(p,S.p[t].pos)>1&&warned(S)>>pullEnd(G,E,w,t)&1&&safePull(G,E,w,t))?6:0; };
    const val=p=>{ const d=Math.min(...F().map(t=>E.dist(p,S.p[t].pos))); return Math.min(d,4)*2-(warned(S)>>p&1?30:0)+(F().some(t=>E.dist(p,S.p[t].pos)<=4)?3:0)+lure(p); }; let b=null, bv=val(P.pos)+.5; for(const m of E.moves(S,w)){ const v=val(m.to)-(m.oa?3:0)-m.n*.05; if(v>bv){ bv=v; b=m.to; } } if(b!==null) yield { k:'m', to:b }; if(S.over!==null||P.hp<=0) return; }
  if(sing){ const m=warned(S), L=F().filter(t=>can(S,E,w,'song',t)&&pullEnd(S,E,w,t)!==S.p[t].pos&&safePull(S,E,w,t)).map(t=>({ t, v:(m>>pullEnd(S,E,w,t)&1?m>>S.p[t].pos&1?4:10:0)+E.shovePath(S,w,t,2,1).length })).sort((a,b)=>b.v-a.v); if(L.length){ P.used.song=S.round; yield { k:'x', id:'song', t:L[0].t }; return; } }
  const t=near().sort((a,b)=>S.p[a].hp-S.p[b].hp)[0]; if(t!==undefined&&can(S,E,w,'claw',t)) yield { k:'x', id:'claw', t }; }
// אחרי המשיכה אפשר עוד לצאת מהסימון ב-Move אחד
function safePull(S,E,w,t){ const G=E.clone(S), to=pullEnd(S,E,w,t); G.p[t].pos=to; return exit(G,E,t,warned(S)); }
// Fire Breath: חרוט של 3 שורות באחד מ-8 כיוונים. כל גיבור שבתוכו יכול לצאת ב-Move אחד. עדיף שניים, ואז מקום שהשיר יכול למשוך אליו, ולא על Harpy
function breathCells(S,w,E){ const F=E.foesOf(S,w), h=allyOf(S,w,'harpy'); let best=0, bv=-1e9; for(const q of E.NB[S.p[w].pos]){ const m=E.burst(S,S.p[w].pos,{ shape:'cone3' },q); if(!m||F.some(t=>m>>S.p[t].pos&1&&!exit(S,E,t,m))) continue;
    const v=F.reduce((n,t)=>n+(m>>S.p[t].pos&1?20:h>=0&&m>>pullEnd(S,E,h,t)&1?5:0)-Math.min(...E.cellsOf(m).map(c=>E.dist(c,S.p[t].pos))),0)+E.cellsOf(m).length-(h>=0&&m>>S.p[h].pos&1?12:0); if(v>bv){ bv=v; best=m; } } return best; }
function* breathBrain(S,E){ const w=S.turn, P=S.p[w], z=mine(S,w,'breath'); if(z) yield { k:'x', id:'breath' }; if(S.over!==null||P.hp<=0) return;
  const prey=()=>E.foesOf(S,w).map(t=>({ t, v:steps(S,E,w,P.pos,S.p[t].pos)*10+S.p[t].hp/S.p[t].max*4 })).sort((a,b)=>a.v-b.v)[0].t; let t=prey(); const m=approach(S,E,w,t); if(m!==null) yield { k:'m', to:m }; if(S.over!==null||P.hp<=0) return;
  t=foesNear(S,E,w,P.pos).sort((a,b)=>S.p[a].hp-S.p[b].hp)[0]; if(t!==undefined&&can(S,E,w,'bite',t)) yield { k:'x', id:'bite', t }; if(S.over===null&&P.hp>0&&!z&&breathCells(S,w,E)) yield { k:'x', id:'inhale' }; }
DC.addClass({ ...base, id:'harpy', name:'Harpy', look:'harpy', main:'cha', speed:3, hp:204, ac:12, mods:{ str:1, dex:1, con:1, int:-2, wis:0, cha:1 }, weapon:{ name:'Claw', d:[2,4], plus:48, type:'slashing' }, opp:[{ lvl:1, use:'claw' }],
  actions:[ { id:'claw', lvl:1, basic:1, attack:1, name:'Claw', icon:'swords', cost:'a', melee:1, range:1, ops:[{ op:'strike' }] },
    { id:'song', lvl:1, conc:1, place:1, name:'Luring Song', icon:'voice', cost:'a', range:4, ops:[{ op:'save', stat:'wis', dc:13, summon:1, fail:[{ op:'conc', id:'lured', who:'foe' },{ op:'pull', n:2 }] }] },
    { id:'reel', lvl:1, place:1, name:'Luring Song', icon:'voice', cost:'', range:5, ops:[{ op:'pull', n:2 }] } ], brain:songBrain });
DC.addClass({ ...base, id:'wyrmling', name:'Red Dragon Wyrmling', short:'Wyrmling', look:'wyrmling', main:'str', speed:3, hp:140, ac:15, mods:{ str:4, dex:0, con:3, int:1, wis:0, cha:2 }, weapon:{ name:'Bite', d:[1,10], plus:53, type:'piercing' }, opp:[{ lvl:1, use:'bite' }],
  actions:[ { id:'bite', lvl:1, basic:1, attack:1, name:'Bite', icon:'bite', cost:'a', melee:1, range:1, ops:[{ op:'strike' }] },
    { id:'inhale', lvl:1, name:'מסמן Fire Breath', say:'Wyrmling מסמן Fire Breath', icon:'fire', cost:'', ops:[{ op:'mark', id:'breath', cells:breathCells },{ op:'st', id:'inhaling', who:'self' }] },
    { id:'breath', lvl:1, name:'Fire Breath', icon:'fire', cost:'b', ops:[{ op:'clear', ids:['inhaling'] },{ op:'fall', id:'breath', all:1, on:[{ op:'save', stat:'dex', dc:13, d:[5,6], half:1, type:'fire' }] }] } ], brain:breathBrain });
if(DC.duo){ const N={ lured:{ name:'Luring Song', icon:'voice', bad:1, endSave:'wis', bySrc:1, n:2, look:'psychic', worth:5, text:'בתור הבא של Harpy היא מושכת אותך שוב, עד 2 משבצות. ‏WIS Save מוצלח בסוף התור שלך משחרר, וגם נזק ששובר את הריכוז של Harpy.' },
    inhaling:{ name:'מכין Fire Breath', icon:'fire', mute:1, noReact:1, prep:1, n:999, worth:0, text:'בלי Reaction עד שהאש נופלת.' } }, Z={ breath:{ name:'Fire Breath', icon:'fire', warn:1, look:'mark', fall:'fire', harm:30, worth:0, text:'האש תיפול כאן אחרי התור של הגיבור האחרון. צא לפני זה. ‏DEX Save מוצלח: חצי נזק.' } };
  Object.assign(DC.statuses,N); Object.assign(DC.duo.statuses,N); Object.assign(DC.zones,Z); Object.assign(DC.duo.zones,Z); for(const id of ['harpy','wyrmling']){ DC.duo.classes[id]=classes[id]; DC.duo.decks[id]=[]; } }
// ---------- הדרקון (מסע 2, קרב 6). המספרים כוונו ב-journeysim.mjs j2 fights=6 ----------
// Cinderwing הוא חלק מהזירה: body = המשבצות שלו, fixed = לא זז, לא נדחף ולא נופל. phases = השלב הבא מתחיל כשנשאר החלק הזה מה-HP: ‏1 על הקרקע, 2 באוויר (air), 3 זעם. fallDmg = הנזק כשהכננות מפילות אותו. last = כשהוא מת הקרב נגמר, גם אם נשאר מי שנלחם איתו
// סדר הסבב: אחרי כל גיבור חוץ מהאחרון פעולה קטנה (minor), ובסוף הסבב (brain, התור שלו ב-S.p) הנשימה. הכללים ב-engine.js: ‏arena, ‏shift, ‏thrown
const MOUTH=2, fireOf=(S,w)=>mine(S,w,'cinder');
// החרוט יוצא מהפה אל המשבצת to ונמשך עד סוף הלוח. a, b = כמה הוא רחב ליד הפה וכמה הוא מתרחב. עמוד מגן על מה שמאחוריו
function fireCone(S,E,to,a,b){ const vx=to%5-MOUTH, vy=to/5|0, L=Math.hypot(vx,vy); let m=0; for(let p=0;p<E.N;p++){ const x=p%5-MOUTH, y=p/5|0, k=(x*vx+y*vy)/L; if(!y&&Math.abs(x)<2||k<.5||Math.abs(x*vy-y*vx)/L>a+k*b||S.wall>>p&1||E.cover(S,MOUTH,p)===2) continue; m|=1<<p; } return m; }
// לכל גיבור שבתוך הסימון יש Move אחד לצאת. בזעם מכוונים לרחוק ביותר, ולפני זה למקום שתופס כמה שיותר גיבורים. אין סימון הוגן: חרוט צר יותר
function fireCells(S,w,E){ const F=E.foesOf(S,w), rage=S.p[w].ph===3, far=F.slice().sort((x,y)=>E.between(S,w,y)-E.between(S,w,x)||S.p[y].hp-S.p[x].hp)[0], aims=rage?[S.p[far].pos]:[...F.map(t=>S.p[t].pos),...Array(5).keys()].map((p,i)=>i<F.length?p:25+p).filter(p=>p>4||p%4===0);
  for(const [a,b] of [[.45,.2],[.45,.1],[.45,0]]){ let best=0, bv=-1; for(const to of aims){ if(to===MOUTH) continue; const m=fireCone(S,E,to,a,b), L=F.filter(t=>m>>S.p[t].pos&1); if(!m||L.some(t=>!exit(S,E,t,m))) continue; const v=L.length*100+E.cellsOf(m).length; if(v>bv){ bv=v; best=m; } } if(best) return best; } return 0; }
// סוף הסבב: אש מסומנת נופלת. בזעם מסומנת מיד חדשה, ולפני זה רק בסבב שאין בו נשימה
function* cinderBrain(S,E){ const w=S.turn, z=fireOf(S,w); if(z) yield { k:'x', id:'inferno' }; if(S.over===null&&(!z||S.p[w].ph===3)&&fireCells(S,w,E)) yield { k:'x', id:'kindle' }; }
// פעולה קטנה. על הקרקע ובזעם: טפר על צמוד וזנב על הרחוק ביותר שבטווח, לסירוגין. באוויר: צלילה. בזעם גם משב כנפיים כששניים צמודים. used.last = מי ספג את הקודמת: עדיף גיבור אחר, ואז מי שנשאר לו יותר HP
function cinderMinor(S,E,w){ const P=S.p[w], F=E.foesOf(S,w), pick=l=>l.sort((x,y)=>(P.used.last===x)-(P.used.last===y)||S.p[y].hp/S.p[y].max-S.p[x].hp/S.p[x].max)[0], k=P.used.minor||0, near=F.filter(t=>E.beside(S,w,S.p[t].pos)), tail=F.filter(t=>!E.aim(S,w,E.defOf(P,{k:'x',id:'tail'}),t)), go=(id,t)=>{ P.used.minor=k+1; if(t!==undefined) P.used.last=t; return { k:'x', id, ...(t===undefined?{}:{t}) }; };
  if(E.air(P)) return go('dive',pick(F)); if(P.ph===3&&near.length>1&&S.round-(P.used.gust||-9)>1){ P.used.gust=S.round; return go('gust'); }
  if(near.length&&(k%2===0||!tail.length)) return go('talon',pick(near)); return tail.length?go('tail',tail.sort((x,y)=>E.between(S,w,y)-E.between(S,w,x)||S.p[y].hp-S.p[x].hp)[0]):null; }
// כמה מסוכן לעמוד ב-p, ליריב שמשחק את הגיבורים בסימולציה
const cinderFear=(S,E,w,t,p)=>E.air(S.p[w])?3:E.beside(S,w,p)?5:E.dist(p,E.spot(S,w,p))<=classes.cinderwing.actions.find(a=>a.id==='tail').range?3:0;
const TAL={ op:'atk', kind:'melee', by:'weapon', stat:'str', hit:12, d:[2,8], plus:35, type:'slashing' };
DC.addClass({ ...base, id:'cinderwing', name:'Cinderwing', boss:1, look:'cinderwing', main:'str', speed:0, hp:245, ac:16, body:[1,2,3], fixed:1, last:1, phases:[200/315,100/315], air:2, fallDmg:40, mods:{ str:5, dex:0, con:4, int:1, wis:1, cha:3 }, weapon:{ name:'טפר', d:[2,8], plus:0, type:'slashing' }, opp:[{ lvl:1, use:'talon' }],
  actions:[ { id:'talon', lvl:1, basic:1, name:'טפר', icon:'claw', cost:'', melee:1, range:1, ops:[TAL] },
    { id:'tail', lvl:1, name:'זנב', icon:'tail', cost:'', range:4, ops:[{ ...TAL, d:[2,10], type:'bludgeoning', on:[{ op:'thrown', n:2 }] }] },
    { id:'gust', lvl:1, name:'משב כנפיים', icon:'wing', cost:'', ops:[{ op:'thrown', n:2, ring:1 }] },
    { id:'dive', lvl:1, place:1, name:'צלילה', icon:'claw', cost:'', range:9, ops:[{ ...TAL, dive:1 }] },
    { id:'kindle', lvl:1, name:'מסמן Fire Breath', say:'Cinderwing מסמן Fire Breath', icon:'fire', cost:'', ops:[{ op:'mark', id:'cinder', cells:fireCells },{ op:'st', id:'kindling', who:'self' }] },
    { id:'inferno', lvl:1, name:'Fire Breath', icon:'fire', cost:'', ops:[{ op:'clear', ids:['kindling'] },{ op:'fall', id:'cinder', all:1, melt:3, on:[{ op:'save', stat:'dex', dc:14, d:[8,6], half:1, type:'fire' }] },{ op:'st', id:'glow', who:'self' }] } ], brain:cinderBrain, minor:cinderMinor, fear:cinderFear });
if(DC.duo){ Object.assign(DC.duo.statuses,{ kindling:{ name:'מכין Fire Breath', icon:'fire', mute:1, until:'fall', n:999, worth:0, text:'האש המסומנת נופלת בסוף הסבב.' }, glow:{ name:'הקשקשים נסדקו', icon:'sun', ac:-3, foeTurns:1, n:2, worth:0, text:'AC ‎−3 לשני התורות הבאים של הגיבורים.' } });
  DC.duo.zones.cinder={ name:'Fire Breath', icon:'fire', warn:1, look:'mark', fall:'fire', harm:36, worth:0, text:'האש תיפול כאן אחרי התור של הגיבור האחרון. צא לפני זה. ‏DEX Save מוצלח: חצי נזק.' };
  DC.duo.granted.winch={ id:'winch', lvl:1, name:'כננת', cost:'a', icon:'winch', pick:'winch', text:'מושך את הכננת הצמודה. כשהשתיים משוכות הוא נופל וסופג 40 נזק.', ops:[{ op:'winch' }] };
  DC.duo.classes.cinderwing=classes.cinderwing; DC.duo.decks.cinderwing=[]; }
// Basilisk: נושך בכל תור, ומביט כל תור שני. המבט מסומן תור מראש ועמוד חוסם אותו
function* gazeBrain(S,E){ const w=S.turn, t=E.foe(S,w), z=mine(S,w,'gaze'); if(z) yield { k:'x', id:'gaze' }; if(S.over!==null) return;
  const m=approach(S,E,w,t); if(m!==null) yield { k:'m', to:m }; if(can(S,E,w,'bite',t)) yield { k:'x', id:'bite', t }; if(S.over===null&&S.p[w].hp>0&&!z&&gazeCells(S,w,E)) yield { k:'x', id:'eyes' }; }
DC.addClass({ ...base, id:'basilisk', name:'Basilisk', boss:1, look:'basilisk', main:'str', speed:3, hp:130, ac:12, mods:{ str:3, dex:-1, con:2, int:-4, wis:-1, cha:-2 }, weapon:{ name:'Bite', d:[4,6], plus:23, type:'piercing' }, opp:[{ lvl:1, use:'bite' }],
  actions:[ { id:'bite', lvl:1, basic:1, attack:1, name:'Bite', icon:'bite', cost:'a', melee:1, range:1, ops:[{ op:'atk', kind:'melee', by:'weapon', hit:3, d:[4,6], mod:1, plus:23, type:'piercing' }] },
    { id:'eyes', lvl:1, name:'מתכונן להביט', icon:'eye', cost:'', ops:[{ op:'mark', id:'gaze', cells:gazeCells },{ op:'st', id:'ready', who:'self' }] },
    { id:'gaze', lvl:1, name:'Petrifying Gaze', icon:'eye', cost:'b', ops:[{ op:'clear', ids:['ready'] },{ op:'fall', id:'gaze', on:[{ op:'save', stat:'con', dc:12, d:[6,8], half:1, type:'psychic', fail:[{ op:'st', id:'stone' }] }] }] } ],
  brain:gazeBrain });
// Ogre: תור אחד מכה פעמיים (או זורק Javelin) ומרים את הנשק, ובתור הבא מכה על המשבצות שסומנו ונתקע
function* smashBrain(S,E){ const w=S.turn, t=E.foe(S,w), z=mine(S,w,'smash');
  if(z){ const on=z.cells>>S.p[t].pos&1; yield { k:'x', id:'smash' }; if(!on&&can(S,E,w,'jav',t)) yield { k:'x', id:'jav', t }; return; }
  const m=approach(S,E,w,t); if(m!==null) yield { k:'m', to:m }; if(can(S,E,w,'club',t)) yield { k:'x', id:'club', t }; else if(can(S,E,w,'jav',t)) yield { k:'x', id:'jav', t };
  if(S.over===null&&S.p[w].hp>0&&E.dist(S.p[w].pos,S.p[t].pos)<=2&&smashCells(S,w,E)) yield { k:'x', id:'raise' }; }
DC.addClass({ ...base, id:'ogre', name:'Ogre', boss:1, look:'ogre', main:'str', speed:3, hp:186, ac:11, mods:{ str:4, dex:-1, con:3, int:-3, wis:-2, cha:-2 }, weapon:{ name:'Greatclub', d:[2,8], plus:13, type:'bludgeoning' }, opp:[{ lvl:1, use:'club' }],
  actions:[ { id:'club', lvl:1, basic:1, attack:1, name:'Greatclub', icon:'hammer', cost:'a', melee:1, range:1, ops:[{ op:'atk', kind:'melee', by:'weapon', hit:2, count:2, d:[2,8], mod:1, plus:13, type:'bludgeoning' }] },
    { id:'jav', lvl:1, attack:1, name:'Javelin', icon:'spear', cost:'b', range:4, ops:[{ op:'atk', kind:'ranged', by:'weapon', hit:6, d:[7,6], mod:1, plus:0, type:'piercing' }] },
    { id:'raise', lvl:1, name:'מרים את הנשק', icon:'hammer', cost:'', ops:[{ op:'mark', id:'smash', cells:smashCells },{ op:'st', id:'ready', who:'self' }] },
    { id:'smash', lvl:1, name:'Smash', icon:'hammer', cost:'a', ops:[{ op:'clear', ids:['ready'] },{ op:'fall', id:'smash', on:[{ op:'save', stat:'dex', dc:14, d:[7,8], plus:10, half:1, type:'bludgeoning', fail:[{ op:'st', id:'prone' }] }] },{ op:'st', id:'stuck', who:'self' }] } ],
  brain:smashBrain });
// Wizard של קרב 2: בלי Shield ו-Mirror Image, ו-AC בסיס 11 (‏14 עם Mage Armor)
// ה-Spell Slots שלו לפי 0.20: ‏2 בהתחלה, 2 ברמה 9, ו-Arcane Recovery מחזיר 2. שינוי ב-Wizard של השחקן לא נוגע בו
{ const W=classes.wizard, two='מחזיר 2 Spell Slots שנוצלו. פעם במשחק.', F={ recF:{ text:two }, slot5:{ text:'עוד 2 Spell Slots.', slots:2 } };
DC.addClass({ ...W, id:'jwizard', slots:{ start:2, note:'Arcane Recovery ברמה 7 מחזיר 2 שנוצלו.' }, features:W.features.map(f=>({ ...f, ...F[f.id] })), actions:W.actions.map(a=>a.id==='recovery'?{ ...a, text:two, ops:[{ op:'gain', slots:2 }] }:a), monster:1, look:'wizard', ac:11, brain:wizBrain }); }
decks.jwizard=decks.wizard.filter(id=>id!=='shieldspell'&&id!=='mirror');
// השיפורים הקבועים של המסע הם מצבים: המנוע קורא רק את המפתחות
const up=(id,name,icon,text,o)=>{ DC.statuses[id]={ name, icon, text, n:999, worth:0, ...o }; };
up('rSword','Longsword +1','sword','‎+1 לפגיעה ולנזק בכל התקפת נשק. נשאר עד סוף האימון.',{ hit:1, dmg:1 });
up('rShield','Shield +1','shield','AC ‎+1. נשאר עד סוף האימון.',{ ac:1 });
up('rBoots','Boots of Striding','leap','Move של 4 משבצות. נשאר עד סוף האימון.',{ speed:1 });
up('rWind','Second Wind','heal','Second Wind פעמיים בקרב. נשאר עד סוף האימון.',{ again_wind:1 });
})();
