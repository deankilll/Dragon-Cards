// המפלצות של המסע, והמצבים של השיפורים. monster:1 = לא מופיע ב-1 נגד 1. לא ב-ORDER: ‏build.mjs ובדיקות המסע טוענים בנפרד.
// brain = התור של מפלצת: generator של פעולות ({k:'m'|'c'|'x',...}). כל פעולה מתבצעת לפני שהבאה נבחרת, אז היא רואה את המצב החדש.
// מהלך מסומן (Ogre, ‏Basilisk) ייכתב כאן: ‏op ‏mark מסמן משבצות, ו-fall מפעיל אותן בתור הבא. שטח עם warn:1 הוא סימון בלבד.
// המספרים: journey1-sim.mjs
(function(){
const { classes, decks }=DC;
// כמה צעדים ממשבצת a עד שצמודים ל-b, מסביב לעמודים ולדמויות
function steps(S,E,w,a,b){ let occ=S.wall; S.p.forEach((Q,i)=>{ if(i!==w&&Q.hp>0) occ|=1<<Q.pos; }); const seen=new Set([a]); let cur=[a]; for(let k=0;k<20;k++){ if(cur.some(p=>E.dist(p,b)===1)) return k; const nx=[]; for(const p of cur) for(const q of E.STEP[p]) if(!seen.has(q)&&!(occ>>q&1)){ seen.add(q); nx.push(q); } cur=nx; if(!cur.length) break; } return 20+E.dist(a,b); }
// ה-Move שמקרב הכי הרבה, או null
function approach(S,E,w,t){ const P=S.p[w], T=S.p[t]; if(E.dist(P.pos,T.pos)===1) return null; let b=null, bv=steps(S,E,w,P.pos,T.pos); for(const m of E.moves(S,w)){ const v=steps(S,E,w,m.to,T.pos)+m.n*.01; if(v<bv){ bv=v; b=m.to; } } return b; }
const can=(S,E,w,id,t)=>S.over===null&&S.p[w].hp>0&&!E.blocked(S,w,E.defOf(S.p[w],{k:'x',id}),t);
function* cutBrain(S,E){ const w=S.turn, t=E.foe(S,w), m=approach(S,E,w,t); if(m!==null) yield { k:'m', to:m }; if(can(S,E,w,'cut',t)) yield { k:'x', id:'cut', t }; }
// הקשת: צמוד = Nimble Escape והתרחקות. אחר כך יורה ממקום שרואה את השחקן, הכי רחוק שאפשר
function* bowBrain(S,E){ const w=S.turn, t=E.foe(S,w), P=S.p[w], T=S.p[t].pos, near=E.dist(P.pos,T)===1; if(near&&can(S,E,w,'nimble')) yield { k:'x', id:'nimble' };
  const val=p=>(E.cover(S,p,T)<2?10:0)+(E.dist(p,T)>1?5:0)+E.dist(p,T); let b=null, bv=val(P.pos)+(near?0:4); for(const m of E.moves(S,w)){ const v=val(m.to); if(v>bv){ bv=v; b=m.to; } } if(b!==null) yield { k:'m', to:b };
  if(S.over!==null||P.hp<=0) return; if(E.dist(P.pos,T)===1){ if(can(S,E,w,'cut',t)) yield { k:'x', id:'cut', t }; } else if(can(S,E,w,'bow',t)) yield { k:'x', id:'bow', t }; }
// ה-Wizard של המסע: היריב הרגיל, אבל בלי להסתתר מאחורי עמוד ובלי לברוח (נשאר עד 2 משבצות)
function* wizBrain(S,E){ const w=S.turn, P=S.p[w];
  for(let i=0;i<12&&S.over===null;i++){ const me=S.p[E.foe(S,w)].pos; let act=null;
    for(let k=0;k<2;k++){ const a=DC.ai.normal(S,w); if(!a||a.k==='e') break; const moved=a.k==='m'||a.to!==undefined&&E.defOf(P,a).pick!=='zone';
      if(moved&&(E.cover(S,a.to,me)===2||E.dist(a.to,me)>Math.max(1,Math.min(2,E.dist(P.pos,me))))){ if(a.k!=='m') break; P.m=0; P.root=1; continue; } act=a; break; }
    if(!act) return; yield act; } }

const base={ monster:1, hpUp:0, features:[], saves:[] };
const goblin=(id,bow)=>DC.addClass({ ...base, id, name:'Goblin', main:'dex', speed:2, hp:12, ac:13, mods:{ str:-1, dex:2, con:0, int:0, wis:-1, cha:-1 }, weapon:{ name:'Scimitar', d:[1,6], plus:0, type:'slashing' }, opp:[{ lvl:1, use:'cut' }],
  actions:[ { id:'cut', lvl:1, basic:1, attack:1, name:'Scimitar', cost:'a', melee:1, range:1, ops:[{ op:'strike' }] },
    ...(bow?[{ id:'bow', lvl:1, basic:1, attack:1, name:'Shortbow', cost:'a', range:4, ops:[{ op:'atk', kind:'ranged', by:'weapon', d:[1,6], mod:1, plus:0, type:'piercing' }] }]:[]),
    { id:'nimble', lvl:1, name:'Nimble Escape', cost:'b', ops:[{ op:'st', id:'disengage', who:'self' }] } ],
  brain:bow?bowBrain:cutBrain, ...(bow?{ bow:1 }:{}), look:bow?'archer':'goblin' });
goblin('goblin',0); goblin('archer',1);
// Wizard של קרב 2: בלי Shield ו-Mirror Image, ו-AC בסיס 11 (‏14 עם Mage Armor)
DC.addClass({ ...classes.wizard, id:'jwizard', monster:1, look:'wizard', ac:11, brain:wizBrain });
decks.jwizard=decks.wizard.filter(id=>id!=='shieldspell'&&id!=='mirror');
// השיפורים הקבועים של המסע הם מצבים: המנוע קורא רק את המפתחות
const up=(id,name,icon,text,o)=>{ DC.statuses[id]={ name, icon, text, n:999, worth:0, ...o }; };
up('rSword','Longsword +1','sword','‎+1 לפגיעה ולנזק בכל התקפת נשק. נשאר עד סוף המסע.',{ hit:1, dmg:1 });
up('rShield','Shield +1','shield','AC ‎+1. נשאר עד סוף המסע.',{ ac:1 });
up('rBoots','Boots of Striding','leap','Move של 4 משבצות. נשאר עד סוף המסע.',{ speed:1 });
up('rWind','Second Wind','heal','Second Wind פעמיים בקרב. נשאר עד סוף המסע.',{ again_wind:1 });
})();
