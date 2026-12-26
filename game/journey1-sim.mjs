// בדיקת מסע 1 במשחקים. קובץ אחד, לא נוגע ב-src: התוספות למנוע נעשות בזיכרון (PATCH) והמפלצות מוגדרות כאן.
// 0.10.6: שני ה-PATCH של שטחים עודכנו ל-harms. wizard.hp נוסה ב-1.03 ודין החזיר ל-0.9 (בטוטוריאל עדיף קל). המספרים של המשחק עצמו: journeysim.mjs
// לשים בתיקיית game/ (נכתב מול 0.9.3) ולהריץ:
//   node journey1-sim.mjs fights 600            ארבעת הקרבות, בכל סוגי השחקן
//   node journey1-sim.mjs fights 600 3,4 hard   רק קרבות 3 ו-4, רק השחקן הקשה
//   node journey1-sim.mjs journey 600           מסע שלם עם פרסים והזדמנות שנייה
//   node journey1-sim.mjs rewards 1000 normal   כמה שווה כל שיפור לבדו
//   pick=none / pick=sword                      בלי פרסים, או רק שיפור אחד (ברירת מחדל: אקראי)
//   ogre.hp=310 goblin.hp=10 ...                שינוי מספר לבדיקה (ראו TUNE)
// היעדים 97, 92, 88, 80 הם ל-normal, עם הפרסים בפנים. overThird = אחוז התורות של היריב שבהם נזק לא מסומן עבר שליש מה-HP המלא, bigMax = התור הכי גדול.
// סוגי שחקן: hard = היריב הקשה, normal = היריב הרגיל, blind = הרגיל בלי לראות סימונים, novice = blind ובכל פעולה רביעית מהלך חוקי אקראי.
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)), src=path.join(here,'src');
const ORDER=['registry.js','data/statuses.js','data/fighter.js','data/wizard.js','data/rogue.js','engine.js','ai.js'];

// ---------- המספרים של המסע ----------
export const TUNE={
  goblin:{ hp:12, d:[1,6], plus:0, ac:13, archer:1 },   // לכל אחד משלושת ה-Goblins. archer = כמה מהם עם Shortbow
  // hp = חלק מה-HP הרגיל. ac = בלי Mage Armor, שמוסיף 3 ב-Level 2, אז 11 נותן AC 14. drop = קלפים שיוצאים מהחפיסה שלו. cap = הרמה שבה הוא מפסיק לעלות
  // stay: 1 = לא מסתתר ולא בורח, 2 = גם נשאר קרוב
  wizard:{ hp:.9, lvl:3, cap:10, stay:2, ac:11, drop:['shieldspell','mirror'] },
  // hit = תוספת ל-+5 מה-SRD. gaze = נזק המבט, חצי בהצלחה. oa = יש Opportunity Attack, חוץ מהתור שבו הוא מתכונן
  basilisk:{ hp:195, hit:7, bite:[2,6], venom:[2,6], plus:13, dc:12, range:2, speed:3, gaze:[10,6], st:'stare', oa:1 },
  // multi = כמה מכות אלה בתור. hit = תוספת ל-+6 מה-SRD. smash = המכה המסומנת. jav = Javelin, כשהאלה תקועה או כשהשחקן רחוק
  // בלי סימון, תור אחד לא עובר שליש מ-110: שתי מכות עד 32, או Javelin עד 33. רק Critical Hit עובר, ומעט
  ogre:{ hp:295, hit:6, multi:2, club:[1,4], plus:8, smash:[10,8], splus:10, dc:14, speed:3, stuck:1, oa:1, jav:[1,6], jplus:23 },
  journey:{ carry:0, second:1, cap:0 },          // carry=1: הנזק מקרבות 1 ו-2 נשאר לקרב הבא. cap=1: הרמה נעצרת ב-1, 5, 7, 10.
};
export const LEVEL=[1,3,5,7], TARGET=[97,92,88,80], NAME=['Goblins','Wizard','Basilisk','Ogre'];
// פרס אחרי קרבות 1-3: בוחרים אחד משלושה שיפורים. נשארים עד סוף המסע
export const REWARDS=[
  [{id:'sword',name:'Longsword +1',st:'rSword'},{id:'hp',name:'עוד 10 HP',hp:10},{id:'card',name:'עוד קלף ביד הפתיחה',hand:1}],
  [{id:'shield',name:'Shield +1',st:'rShield'},{id:'wind',name:'Second Wind פעמיים בקרב',st:'rWind'},{id:'boots',name:'Boots of Striding: Move של 4',st:'rBoots'}],
  [{id:'cloak',name:'Cloak of Protection',st:'rCloak'},{id:'surge',name:'Action Surge פעמיים בקרב',st:'rSurge'},{id:'hp2',name:'עוד 15 HP',hp:15}] ];
const give=(run,q)=>{ if(q.hp) run.hp+=q.hp; if(q.st) run.sts.push(q.st); if(q.hand) run.hand+=q.hand; return run; };
// הפרסים שכבר נבחרו לפני קרב f. pick: random, none, או שם של שיפור אחד
const pickOf=(seed,k,pick)=>pick==='random'?Math.floor(((Math.imul(seed+k*7919,2654435761)>>>8)%3000)/1000):REWARDS[k].findIndex(q=>q.id===pick);
const newRun=()=>({ hp:0, sts:[], hand:0, miss:0 });
const runFor=(seed,f,pick)=>{ const run=newRun(); for(let k=0;k<f;k++){ const i=pickOf(seed,k,pick); if(i>=0) give(run,REWARDS[k][i]); } return run; };

// ---------- תוספות למנוע ול-AI. כל אחת היא מה שצריך להיכנס לקוד האמיתי ----------
const PATCH={
 'engine.js':[
  // שטח warn = סימון בלבד: לא פוגע בכניסה ובסיום תור, ולא מפריע לעבור דרכו
  ["if(P.hp<=0||S.over!==null||z.hit>>w&1","if(d.warn||P.hp<=0||S.over!==null||z.hit>>w&1"],
  ["for(const z of S.zones) if((z.cells>>q&1)&&!(z.cells>>s.p&1)&&!(z.hit>>w&1)&&harms(S,z,w)) c+=","for(const z of S.zones) if(!zones[z.id].warn&&(z.cells>>q&1)&&!(z.cells>>s.p&1)&&!(z.hit>>w&1)&&harms(S,z,w)) c+="],
  ["for(const z of S.zones) if((z.cells>>q&1)&&!(z.cells>>prev&1)&&!(z.hit>>w&1)&&harms(S,z,w)&&!o.includes(z.id))","for(const z of S.zones) if(!zones[z.id].warn&&(z.cells>>q&1)&&!(z.cells>>prev&1)&&!(z.hit>>w&1)&&harms(S,z,w)&&!o.includes(z.id))"],
  ["for(const z of zonesAt(S,m.to)) if(!zones[z.id].enter&&","for(const z of zonesAt(S,m.to)) if(!zones[z.id].warn&&!zones[z.id].enter&&"],
  // mark: מסמן משבצות לתור הבא. fall: מה שסומן קורה עכשיו, על מי שעומד שם
  ["      case 'clear': for","      case 'mark': { const m=op.cells(S,w,DC.engine)&~S.wall; S.zones=S.zones.filter(z=>!(z.id===op.id&&z.src===w)); S.zones.push({ id:op.id, src:w, cells:m, hit:0 }); emit(S,{t:'newzone',w,id:op.id,cells:m}); if(S.stat&&S.stat.mark) S.stat.mark(w,m); break; }\n      case 'fall': { const z=S.zones.find(z=>z.id===op.id&&z.src===w); if(!z) break; S.zones=S.zones.filter(q=>q!==z); emit(S,{t:'unzone',w,id:op.id}); let k=0; for(const i of foesOf(S,w)) if(z.cells>>S.p[i].pos&1){ k++; yield* runOps(S,w,i,c,op.on,{}); if(S.over!==null) return; } if(S.stat&&S.stat.fall) S.stat.fall(w,k); break; }\n      case 'clear': for"],
  // בלי עליית רמה: מפלצות, וקרב 1 (S.flat). P.cap = הרמה הגבוהה ביותר בקרב הזה
  ["if(P.started&&P.lvl<MAXLVL){","if(P.started&&P.lvl<(P.cap||MAXLVL)&&!S.flat&&!K.brain){"],
  ["return { rng:S.rng,","return { flat:S.flat, rng:S.rng,"], ["p:S.p.map(P=>({ cls:P.cls,","p:S.p.map(P=>({ cap:P.cap, cls:P.cls,"],
  // שיפור: פעולה של פעם בקרב פעמיים, ועוד 1 לכל Save
  ["if(def.once&&P.used[def.id]) return 'used';","if(def.once&&(P.used[def.id]||0)>sum(P,'again_'+def.id)) return 'used';"],
  ["if(def.once) P.used[def.id]=1;","if(def.once) P.used[def.id]=(P.used[def.id]||0)+1;"],
  ["const saveBonus=(P,a)=>","const saveBonus=(P,a)=>(a==='dex'||a==='str'?0:sum(P,'saveUp'))+"],
  // שיפור של Stamina
  ["K.slots.start+features(P.cls,P.lvl).slots","K.slots.start+sum(P,'slots')"]],
 'ai.js':[
  // בתוך העתידים המדומים מפלצת משחקת עם brain שלה
  ["function playTurn(S){ const w=S.turn;","function playTurn(S){ const w=S.turn, br=classes[S.p[w].cls].brain; if(br){ drive(br(S,E),S); if(S.over===null) drive(E.finish(S),S); return; }"]],
};
export function load(T){  for(const f of ORDER){ let s=fs.readFileSync(path.join(src,f),'utf8'); for(const [a,b] of PATCH[f]||[]){ if(s.split(a).length!==2) throw Error('PATCH לא מתאים לקוד: '+f+': '+a); s=s.replace(a,()=>b); } vm.runInThisContext(s,{filename:f}); }
  const DC=globalThis.DC; monsters(DC,T); return DC; }

// ---------- עזרים ליריבים ----------
const X=p=>p%4, Y=p=>p>>2, at=(x,y)=>x>=0&&x<4&&y>=0&&y<5?y*4+x:-1;
// כמה צעדים ממשבצת a עד שצמודים ל-b, מסביב לעמודים ולדמויות
function steps(S,E,w,a,b){ let occ=S.wall; S.p.forEach((Q,i)=>{ if(i!==w&&Q.hp>0) occ|=1<<Q.pos; }); const seen=new Set([a]); let cur=[a]; for(let k=0;k<20;k++){ if(cur.some(p=>E.dist(p,b)===1)) return k; const nx=[]; for(const p of cur) for(const q of E.STEP[p]) if(!seen.has(q)&&!(occ>>q&1)){ seen.add(q); nx.push(q); } cur=nx; if(!cur.length) break; } return 20+E.dist(a,b); }
// אפשר לצאת מהסימון m ב-Move אחד?
function exit(S,E,t,m){ let occ=S.wall; for(const Q of S.p) if(Q.hp>0) occ|=1<<Q.pos; let cur=[S.p[t].pos]; const seen=new Set(cur), n=E.baseSpeed(S.p[t]); if(!(m>>cur[0]&1)) return true; for(let k=0;k<n;k++){ const nx=[]; for(const p of cur) for(const q of E.STEP[p]) if(!seen.has(q)&&!(occ>>q&1)){ seen.add(q); if(!(m>>q&1)) return true; nx.push(q); } cur=nx; } return false; }
function* approach(S,E,w,t){ const P=S.p[w], T=S.p[t]; if(E.dist(P.pos,T.pos)===1) return; let b=null, bv=steps(S,E,w,P.pos,T.pos); for(const m of E.moves(S,w)){ const v=steps(S,E,w,m.to,T.pos)+m.n*.01; if(v<bv){ bv=v; b=m.to; } } if(b!==null) yield* E.act(S,{k:'m',to:b}); }
const can=(S,E,w,id,t)=>!E.blocked(S,w,E.defOf(S.p[w],{k:'x',id}),t);
const mine=(S,w)=>S.zones.find(z=>z.src===w&&z.cells);

// ---------- המפלצות ----------
function monsters(DC,T){
  DC.classes.wizard.ac=T.wizard.ac;
  const base={ hpUp:0, features:[], decks:0, saves:[] }, noOA=M=>M.oa?[]:[{ lvl:1, id:'x', name:'', mod:{ noReact:1 } }], G=T.goblin, B=T.basilisk, O=T.ogre;
  Object.assign(DC.statuses,{
    busy:{ name:'מתכונן', icon:'down', noReact:1, n:999, worth:0 },
    stuck:{ name:'האלה תקועה', icon:'hammer', bad:1, foeAdv:1, at:'start', worth:0 },
    stare:{ name:'מבט', icon:'blind', bad:1, noMove:1, n:1, worth:6 },
    stone:{ name:'Restrained', icon:'web', bad:1, noMove:1, dis:1, foeAdv:1, dexDis:1, n:1, worth:10 },
    rSword:{ name:'Longsword +1', hit:1, dmg:1, n:999, worth:0 }, rShield:{ name:'Shield +1', ac:1, n:999, worth:0 }, rCloak:{ name:'Cloak of Protection', ac:1, dexSave:1, strSave:1, saveUp:1, n:999, worth:0 }, rBoots:{ name:'Boots of Striding', speed:1, n:999, worth:0 }, rWind:{ name:'Second Wind', again_wind:1, n:999, worth:0 }, rSurge:{ name:'Action Surge', again_surge:1, n:999, worth:0 } });
  // harm = כמה ה-AI נזהר מלעמוד שם
  Object.assign(DC.zones,{ smash:{ name:'מכת אלה', icon:'hammer', warn:1, harm:(O.smash[0]*(O.smash[1]+1)/2+O.splus)*.75, worth:0 }, gaze:{ name:'מבט', icon:'blind', warn:1, harm:6+B.gaze[0]*(B.gaze[1]+1)/2*.75, worth:0 } });
  // Goblin: AC 15, ‏+4, ‏1d6+2, ו-Disengage ב-Bonus Action
  const gob=(id,bow)=>DC.addClass({ ...base, id, name:'Goblin', main:'dex', speed:2, hp:G.hp, ac:G.ac, mods:{str:-1,dex:2,con:0,int:0,wis:-1,cha:-1}, weapon:{ name:'Scimitar', d:G.d, plus:G.plus, type:'slashing' }, opp:[{ lvl:1, use:'cut' }],
    actions:[ { id:'cut', lvl:1, basic:1, attack:1, name:'Scimitar', cost:'a', melee:1, range:1, ops:[{ op:'strike' }] }, ...(bow?[{ id:'bow', lvl:1, basic:1, attack:1, name:'Shortbow', cost:'a', range:4, ops:[{ op:'atk', kind:'ranged', by:'weapon', d:G.d, mod:1, plus:G.plus, type:'piercing' }] }]:[]), { id:'nimble', lvl:1, name:'Nimble Escape', cost:'b', ops:[{ op:'st', id:'disengage', who:'self' }] } ],
    brain:bow?bowBrain:cutBrain });
  gob('goblin',0); gob('archer',1);
  // Basilisk: ‏AC 15, ‏+5. נושך בכל תור, ומביט כל תור שני. המבט מסומן תור מראש ועמוד חוסם אותו
  DC.addClass({ ...base, id:'basilisk', name:'Basilisk', main:'str', speed:B.speed, hp:B.hp, ac:15, mods:{str:3,dex:-1,con:2,int:-4,wis:-1,cha:-2}, weapon:{ name:'Bite', d:B.bite, plus:B.plus, type:'piercing' }, opp:[{ lvl:1, use:'bite' }], features:noOA(B),
    actions:[ { id:'bite', lvl:1, basic:1, attack:1, name:'Bite', cost:'a', melee:1, range:1, ops:[{ op:'atk', kind:'melee', by:'weapon', hit:B.hit, d:B.bite, mod:1, plus:B.plus+Math.round(B.venom[0]*(B.venom[1]+1)/2), type:'piercing' }] },
      { id:'eyes', lvl:1, name:'סימון מבט', cost:'', ops:[{ op:'mark', id:'gaze', cells:(S,w,E)=>{ const a=S.p[w].pos, t=E.foe(S,w), of=r=>{ let m=0; for(let p=0;p<20;p++) if(p!==a&&E.dist(a,p)<=r&&E.cover(S,a,p)<2) m|=1<<p; return m; }, m=of(B.range); return exit(S,E,t,m)?m:exit(S,E,t,of(1))?of(1):0; } },{ op:'st', id:'busy', who:'self' }] },
      { id:'gaze', lvl:1, name:'Petrifying Gaze', cost:'b', ops:[{ op:'clear', ids:['busy'] },{ op:'fall', id:'gaze', on:[{ op:'save', stat:'con', dc:B.dc, ...(B.gaze[0]?{ d:B.gaze, half:1, type:'psychic' }:{}), fail:[{ op:'st', id:B.st }] }] }] } ],
    brain:function*(S,E){ const w=S.turn, t=E.foe(S,w), z=mine(S,w); if(z) yield* E.act(S,{k:'x',id:'gaze'}); if(S.over!==null) return; yield* approach(S,E,w,t); if(can(S,E,w,'bite',t)) yield* E.act(S,{k:'x',id:'bite',t}); if(S.over===null&&!z) yield* E.act(S,{k:'x',id:'eyes'}); } });
  // Ogre: ‏AC 11, ‏+6, 3 משבצות בתור. תור אחד מכה פעמיים (או Javelin) ומרים, תור שני מוריד על המשבצות שסומנו ונתקע
  DC.addClass({ ...base, id:'ogre', name:'Ogre', main:'str', speed:O.speed, hp:O.hp, ac:11, mods:{str:4,dex:-1,con:3,int:-3,wis:-2,cha:-2}, weapon:{ name:'Greatclub', d:O.club, plus:O.plus, type:'bludgeoning' }, opp:[{ lvl:1, use:'club' }], features:noOA(O),
    actions:[ { id:'club', lvl:1, basic:1, attack:1, name:'Greatclub', cost:'a', melee:1, range:1, ops:[{ op:'atk', kind:'melee', by:'weapon', hit:O.hit, count:O.multi, d:O.club, mod:1, plus:O.plus, type:'bludgeoning' }] },
      { id:'jav', lvl:1, attack:1, name:'Javelin', cost:'b', range:4, ops:[{ op:'atk', kind:'ranged', by:'weapon', hit:O.hit, d:O.jav, mod:1, plus:O.jplus, type:'piercing' }] },
      { id:'raise', lvl:1, name:'הרמת אלה', cost:'', ops:[{ op:'mark', id:'smash', cells:smashCells },{ op:'st', id:'busy', who:'self' }] },
      { id:'smash', lvl:1, name:'מכת אלה', cost:'a', ops:[{ op:'clear', ids:['busy'] },{ op:'fall', id:'smash', on:[{ op:'save', stat:'dex', dc:O.dc, d:O.smash, plus:O.splus, half:1, type:'bludgeoning', fail:[{ op:'st', id:'prone' }] }] }, ...(O.stuck?[{ op:'st', id:'stuck', who:'self' }]:[])] } ],
    brain:function*(S,E){ const w=S.turn, t=E.foe(S,w); const z=mine(S,w); if(z){ const on=z.cells>>S.p[t].pos&1; yield* E.act(S,{k:'x',id:'smash'}); if(O.jav[0]&&!on&&S.over===null&&can(S,E,w,'jav',t)) yield* E.act(S,{k:'x',id:'jav',t}); return; } yield* approach(S,E,w,t); if(can(S,E,w,'club',t)) yield* E.act(S,{k:'x',id:'club',t}); else if(O.jav[0]&&can(S,E,w,'jav',t)) yield* E.act(S,{k:'x',id:'jav',t}); if(S.over===null&&E.dist(S.p[w].pos,S.p[t].pos)<=2) yield* E.act(S,{k:'x',id:'raise'}); } });
}
// מלבן של 3 על 2 לפני ה-Ogre, בכיוון שמכסה את השחקן ואת הכי הרבה משבצות
function smashCells(S,w,E){ const a=S.p[w].pos, t=S.p[E.foe(S,w)].pos; let best=0,bv=-1; for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){ let m=0,n=0; for(let k=1;k<=2;k++) for(let j=-1;j<=1;j++){ const q=at(X(a)+dx*k+dy*j,Y(a)+dy*k+dx*j); if(q>=0&&!(S.wall>>q&1)){ m|=1<<q; n++; } } const v=n+(m>>t&1?10:0); if(v>bv){ bv=v; best=m; } } return exit(S,E,E.foe(S,w),best)?best:0; }
function* cutBrain(S,E){ const w=S.turn, t=E.foe(S,w); yield* approach(S,E,w,t); if(can(S,E,w,'cut',t)) yield* E.act(S,{k:'x',id:'cut',t}); }
// הקשת: צמוד = Nimble Escape והתרחקות. אחר כך יורה ממקום שרואה את השחקן, הכי רחוק שאפשר
function* bowBrain(S,E){ const w=S.turn, t=E.foe(S,w), P=S.p[w], T=S.p[t].pos, near=E.dist(P.pos,T)===1; if(near) yield* E.act(S,{k:'x',id:'nimble'});
  const val=p=>(E.cover(S,p,T)<2?10:0)+(E.dist(p,T)>1?5:0)+E.dist(p,T); let b=null,bv=val(P.pos)+(near?0:4); for(const m of E.moves(S,w)){ const v=val(m.to); if(v>bv){ bv=v; b=m.to; } } if(b!==null) yield* E.act(S,{k:'m',to:b});
  if(E.dist(P.pos,T)===1){ if(can(S,E,w,'cut',t)) yield* E.act(S,{k:'x',id:'cut',t}); } else if(can(S,E,w,'bow',t)) yield* E.act(S,{k:'x',id:'bow',t}); }

// ---------- קרב ----------
// run = מה שעובר בין קרבות: {hp, sts, hand, miss}
export function setup(DC,T,f,seed,run={},stat=null){ const E=DC.engine, R=DC.rules, K=DC.classes.fighter, lvl=LEVEL[f];
  const wiz=f===1, S=E.create({ seed, first:0, cls:wiz?['fighter','wizard']:['fighter'], stat }), P=S.p[0]; S.flat=f===0;
  const CAP=T.journey.cap&&[1,5,7,10][f];
  const lift=(Q,l)=>{ const C=DC.classes[Q.cls]; Q.lvl=l; let h=C.hp+C.hpUp*(l-1); for(const x of C.features) if(x.lvl<=l) h+=x.hp||0; Q.max=Q.hp=h; Q.slots=E.slotMax(Q); };
  for(const id of run.sts||[]) P.st.push({ id, n:999, left:0, src:0, dc:0 });
  lift(P,lvl); if(CAP) P.cap=CAP; P.max+=run.hp||0; P.hp=Math.max(1,P.max-(run.miss||0));
  // חפיסה. קרב 1: רק Heavy Strike ו-Handaxe. קרב 2: ‏Brace ו-Shield Slam תמיד ביד
  const HF=R.handFirst+(run.hand||0); let deck=f===0?[...Array(20)].map((_,i)=>i%2?'heavy':'handaxe'):DC.decks.fighter.slice(); const keep=(f===1?['brace','slam']:[]); for(const id of keep) deck.splice(deck.indexOf(id),1);
  const deal=()=>{ do{ E.shuffle(S,deck); }while(!E.okHand(keep.concat(deck.slice(-(HF-keep.length))))); }; deal();
  // החלפה כמו ב-1 נגד 1: מחזירים קלפים שרחוקים מהרמה
  let h=deck.splice(-(HF-keep.length)); const back=h.filter(id=>DC.cards[id].level>lvl+1); if(back.length&&f){ h=h.filter(id=>!back.includes(id)); h.push(...deck.splice(-back.length)); deck.push(...back); E.shuffle(S,deck); } P.hand=keep.concat(h); P.deck=deck; P.disc=[];
  if(wiz){ const Q=S.p[1]; if(T.wizard.drop.length){ const all=Q.deck.concat(Q.hand).filter(id=>!T.wizard.drop.includes(id)); do E.shuffle(S,all); while(!E.okHand(all.slice(0,5))); Q.hand=all.slice(0,5); Q.deck=all.slice(5); } lift(Q,T.wizard.lvl); Q.cap=T.wizard.cap; Q.max=Q.hp=Math.round(Q.max*T.wizard.hp); }
  else { const add=(cls,pos)=>{ const C=DC.classes[cls]; S.p.push({ cls, side:1, pos, sp:0, mu:0, root:0, lvl:1, hp:C.hp, max:C.hp, deck:[], hand:[], disc:[], a:1,b:1,m:1,r:1, slots:0, used:{}, tused:{}, st:[], conc:null, started:1 }); };
    const open=l=>l.filter(p=>!(S.wall>>p&1)), my=P.pos;
    if(f===0){ const row=E.shuffle(S,open([4,5,6,7])); for(let i=0;i<3-T.goblin.archer;i++) add('goblin',row[i]??open([1,2,0,3]).find(p=>!S.p.some(q=>q.pos===p))); for(let i=0;i<T.goblin.archer;i++) add('archer',X(my)>1?0+i:3-i); }
    else add(f===2?'basilisk':'ogre',at(3-X(my),0)); }
  return S; }

function pickAct(DC,S,who){ const E=DC.engine, A=DC.ai; if(who==='hard'){ const foes=E.foesOf(S,0).length; return A.choose(S,{ samples:SAMPLES, depth:foes+1 }); }
  if(who==='novice'&&E.rnd(S)<.25){ const L=E.legal(S,0); if(L.length) return L[Math.floor(E.rnd(S)*L.length)]; }
  const Z=S.zones; if(who!=='normal') S.zones=Z.filter(z=>!DC.zones[z.id].warn); const a=A.normal(S,0); S.zones=Z; return a||{k:'e'}; }
// ה-Wizard של קרב 2: היריב הרגיל, אבל בלי להסתתר ובלי לברוח
function wizAct(DC,S,T){ const E=DC.engine, P=S.p[1], me=S.p[0].pos; for(let k=0;k<2;k++){ const a=DC.ai.normal(S,1); if(!a) break; const moved=a.k==='m'||a.to!==undefined&&E.defOf(P,a).pick!=='zone'; if(moved&&(E.cover(S,a.to,me)===2||E.dist(a.to,me)>(T.wizard.stay===2?Math.max(1,Math.min(2,E.dist(P.pos,me))):Math.max(2,E.dist(P.pos,me))))){ if(a.k!=='m') break; P.m=0; P.root=1; continue; } return a; } return {k:'e'}; }
let SAMPLES=20;
export function fight(DC,T,f,seed,who,run){ let plain=0; const E=DC.engine, A=DC.ai, st={ marks:0, marked:0, noExit:0, hits:0, falls:0, dealt:0, zero:0, turns:0, noAtk:0, rolls:0, foeTurns:0, low:1, big:0, over:0, src:{}, lead:0 };
  const stat={ play(){},use(){},draw(){},dmg:(w,n,o)=>{ if(w===0){ st.dealt+=n; } else { st.src[o]=(st.src[o]||0)+n; if(o!=='מכת אלה'&&o!=='Petrifying Gaze') plain+=n; } }, fall:(w,k)=>{ st.falls++; if(k) st.hits++; } };
  const S=setup(DC,T,f,seed,run,stat); let g=0; while(S.over===null&&g++<240){ const w=S.turn, P=S.p[w], br=DC.classes[P.cls].brain;
    if(w===0) for(const z of S.zones) if(DC.zones[z.id].warn){ st.marks++; if(z.cells>>P.pos&1){ st.marked++; P.m=1; P.sp=P.st.some(s=>s.id==='prone')?1:0; P.mu=0; if(!E.moves(S,0).some(m=>!(z.cells>>m.to&1))) st.noExit++; } }
    plain=0; const full=S.p[0].max; A.drive(E.begin(S),S); if(S.over!==null) break;
    if(br){ st.foeTurns++; A.drive(br(S,E),S); }
    else { const d0=st.dealt; let atk=0; for(let i=0;i<12&&S.over===null;i++){ const a=w===0?pickAct(DC,S,who):T.wizard.stay?wizAct(DC,S,T):A.normal(S,w)||{k:'e'}; if(a.k==='e') break; if(w===0&&a.k!=='m'){ const D=E.defOf(P,a); if(D.range||D.pick==='charge') atk=1; } A.drive(E.act(S,a),S); } if(w===0){ st.turns++; if(st.dealt===d0) st.zero++; if(!atk) st.noAtk++; } else st.foeTurns++; }
    if(S.over===null) A.drive(E.finish(S),S); if(w!==0){ st.big=Math.max(st.big,plain/full); if(plain>full/3) st.over++; } st.low=Math.min(st.low,S.p[0].hp/S.p[0].max); }
  const P=S.p[0]; return { win:S.over===0, open:S.over===null, round:S.round, hp:P.hp/P.max, miss:P.max-P.hp, foe:S.p.slice(1).reduce((s,p)=>s+Math.max(0,p.hp),0)/S.p.slice(1).reduce((s,p)=>s+p.max,0), lvl:P.lvl, ...st }; }

// ---------- מסע שלם ----------
export function journey(DC,T,seed,who,pick){ const run=newRun(), J=T.journey, out={ rounds:0, fights:0, lost:[0,0,0,0], done:0, first:1 }; let second=J.second;
  for(let f=0;f<4;f++){ if(f===3||!J.carry) run.miss=0; for(let k=0;;k++){ const r=fight(DC,T,f,seed*31+f*7+k*3+1,who,run); out.rounds+=r.round; out.fights++; if(r.win){ run.miss=r.miss; break; } out.lost[f]++; out.first=0; if(!second) { out.end=f; return out; } second--; }
    if(f<3){ const i=pickOf(seed,f,pick); if(i>=0) give(run,REWARDS[f][i]); } }
  out.done=1; return out; }

// ---------- הרצה ----------
const setT=(T,sets)=>{ for(const s of sets){ const [p,v]=s.split('='), k=p.split('.'); if(!(k[1] in T[k[0]])) throw Error('אין '+p); T[k[0]][k[1]]=/^[[\d.-]/.test(v)?JSON.parse(v):v; } return T; };
async function pool(job,n,sets){ const W=Math.min(os.cpus().length,n), parts=await Promise.all([...Array(W)].map((_,i)=>new Promise((r,j)=>{ const k=new Worker(fileURLToPath(import.meta.url),{ workerData:{ ...job, from:Math.floor(n*i/W), to:Math.floor(n*(i+1)/W), sets } }); k.on('message',r); k.on('error',j); }))); return parts.flat(); }
const avg=(l,f)=>l.length?l.reduce((s,x)=>s+f(x),0)/l.length:0, pc=(a,b)=>b?+(100*a/b).toFixed(1):null;
if(!isMainThread){ const j=workerData, T=setT(structuredClone(TUNE),j.sets), DC=load(T), out=[]; SAMPLES=j.samples; for(let g=j.from;g<j.to;g++) out.push(j.f===undefined?journey(DC,T,g+1,j.who,j.pick):fight(DC,T,j.f,g*7919+17,j.who,runFor(g+1,j.f,j.pick))); parentPort.postMessage(out); }
else if(process.argv[1]===fileURLToPath(import.meta.url)){ const a=process.argv.slice(2), sets=a.filter(x=>/^[a-z]+\.[a-z]+=/.test(x)), n=+(a.find(x=>/^\d{2,}$/.test(x))||600), samples=+(a.find(x=>/^s\d+$/.test(x))||'s20').slice(1), who=a.filter(x=>/^(hard|normal|blind|novice)$/.test(x)), fs_=(a.find(x=>/^[1-4](,[1-4])*$/.test(x))||'1,2,3,4').split(',').map(x=>x-1);
  const pick=(a.find(x=>x.startsWith('pick='))||'pick=random').slice(5);
  if(a[0]==='journey') for(const w of who.length?who:['normal','hard','blind']){ const G=await pool({ who:w, pick, samples },n,sets); console.log(JSON.stringify({ who:w, pick, n, done:pc(G.filter(g=>g.done).length,n), noLoss:pc(G.filter(g=>g.first).length,n), rounds:+avg(G.filter(g=>g.done),g=>g.rounds).toFixed(1), lost:[0,1,2,3].map(f=>pc(G.reduce((s,g)=>s+g.lost[f],0),n)), end:[0,1,2,3].map(f=>pc(G.filter(g=>g.end===f).length,n)) })); }
  // כמה שווה כל שיפור לבדו, בקרבות שאחריו
  else if(a[0]==='rewards') for(let k=0;k<3;k++) for(const q of [{id:'none'},...REWARDS[k]]) for(const w of who.length?who:['normal']){ const o=[]; for(let f=k+1;f<4;f++){ const G=await pool({ f, who:w, samples, pick:q.id },n,sets); o.push(NAME[f]+' '+pc(G.filter(g=>g.win).length,n)); } console.log(JSON.stringify({ after:NAME[k], reward:q.id, who:w, n, win:o })); }
  else for(const f of fs_) for(const w of who.length?who:['hard','normal','blind','novice']){ const G=await pool({ f, who:w, samples, pick },n,sets), W=G.filter(g=>g.win), r=G.map(g=>g.round).sort((x,y)=>x-y), q=p=>r[Math.floor(r.length*p)], src={}; for(const g of G) for(const k in g.src) src[k]=(src[k]||0)+g.src[k]/n; for(const k in src) src[k]=+src[k].toFixed(1);
    console.log(JSON.stringify({ f:NAME[f], who:w, n, win:pc(W.length,n), goal:TARGET[f], open:G.filter(g=>g.open).length||undefined, rounds:+avg(G,g=>g.round).toFixed(1), p10:q(.1), p90:q(.9), hpLeft:pc(avg(W,g=>g.hp),1), above50:pc(G.filter(g=>g.low>.5).length,n), foeLeft:pc(avg(G.filter(g=>!g.win),g=>g.foe),1), zero:pc(avg(G,g=>g.zero),avg(G,g=>g.turns)), noAtk:pc(avg(G,g=>g.noAtk),avg(G,g=>g.turns)), ...(f>1?{ marked:pc(avg(G,g=>g.marked),avg(G,g=>g.marks)), noExit:pc(avg(G,g=>g.noExit),avg(G,g=>g.marked)), hit:pc(avg(G,g=>g.hits),avg(G,g=>g.falls)), falls:+avg(G,g=>g.falls).toFixed(1) }:{}), lvl:+avg(G,g=>g.lvl).toFixed(1), overThird:pc(avg(G,g=>g.over),avg(G,g=>g.foeTurns)), bigP95:pc(G.map(g=>g.big).sort((x,y)=>x-y)[Math.floor(n*.95)],1), bigMax:pc(Math.max(...G.map(g=>g.big)),1), src })); } }
