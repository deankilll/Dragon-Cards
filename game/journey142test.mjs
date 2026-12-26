// תיקוני 0.14.2 בלי דפדפן: Goblins שלא עומדים, ה-Wizard שנסוג, שאלת Opportunity Attack, וסימון שאפשר לתקוף ולצאת ממנו. node journey142test.mjs
import assert from 'node:assert'; import { files, load, runFor } from './journeysim.mjs';
const DC=load(await files()), E=DC.engine, A=DC.ai, J=DC.journey;
let n=0; const t=(name,f)=>{ f(); n++; console.log('✓ '+name); };
const realH=E.harms, see=on=>{ E.harms=on?(S,z,w)=>DC.zones[z.id].warn?S.p[z.src].side!==S.p[w].side:realH(S,z,w):realH; };
const hero=S=>{ for(let i=0;i<12&&S.over===null;i++){ const a=A.normal(S,0); if(!a||a.k==='e') break; A.drive(E.act(S,a),S); } };
// קרב שלם. foe מריץ תור של יריב, me תור של השחקן
function game(fi,seed,{ lesson=0, me=hero, foe }={}){ const S=J.create(fi?runFor(DC,fi,seed):J.newRun(),fi,seed,{ lesson }); let k=0;
  while(S.over===null&&k++<240){ const w=S.turn; A.drive(E.begin(S),S); if(S.over!==null) break; if(w) foe(S,w); else me(S); if(S.over===null) A.drive(E.finish(S),S); } return S; }
const brain=(S,w)=>{ for(const a of (J.scripted(S)?J.goblinScript:DC.classes[S.p[w].cls].brain)(S,E)){ A.drive(E.act(S,a),S); if(S.over!==null) break; } };
t('1: כל Goblin עושה משהו בכל תור, גם בהדרכה', ()=>{ let turns=0;
  const lessonHero=S=>{ if(!(S.les&&S.round<=3)) return hero(S); for(const st of J.LESSON.steps.filter(x=>x.r===S.round&&!x.info)){ const a=st.any?st.any[S.p[0].hp&1]:st.a; if(a.k==='e') continue; const d=J.LESSON.dice[S.round]?.[a.id]; if(d) S.fix=d.slice(); A.drive(E.act(S,a),S); delete S.fix; } };
  for(const lesson of [0,1]) for(let g=0;g<200;g++) game(0,g*31+1,{ lesson, me:lessonHero, foe:(S,w)=>{ let did=0; const br=J.scripted(S)?J.goblinScript:DC.classes[S.p[w].cls].brain; for(const a of br(S,E)){ did++; A.drive(E.act(S,a),S); if(S.over!==null) break; } turns++; assert.ok(did,`Goblin בלי פעולה: seed ${g*31+1}, סבב ${S.round}, שיעור ${lesson}`); } });
  assert.ok(turns>2000); });
t('2 ו-3: ה-Wizard נסוג עד 2 משבצות, לא מאחורי עמוד שחוסם, והשאלה על Opportunity Attack מופיעה ברוב הקרבות ופעם אחת בלי קלף', ()=>{ let moved=0, asked=0, retreats=0; const N=600;
  for(let g=0;g<N;g++){ let m=0, q=0; game(1,g*7919+17,{ foe:(S,w)=>{ const adj=E.dist(S.p[0].pos,S.p[w].pos)===1; let first=1; for(const a of DC.classes.jwizard.brain(S,E)){ if(a.k==='m'){ m=1; if(first&&adj){ retreats++; assert.equal(E.dist(a.to,S.p[0].pos),2); assert.ok(E.cover(S,a.to,S.p[0].pos)<2,'הסתתר'); } } if(a.k==='m'||a.id!=='shock') first=0; const gen=E.act(S,a); let r=gen.next(); while(!r.done){ if(r.value.k==='opp'&&r.value.w===0) q=1; r=gen.next(A.react(S,r.value)); } if(S.over!==null) break; } } }); moved+=m; asked+=q; }
  assert.ok(moved/N>.9,'זז ב-'+moved/N); assert.ok(asked/N>.85,'נשאל ב-'+asked/N); assert.ok(retreats>N); });
t('3: ב-1 נגד 1 ובשאר הקרבות אין שאלה בלי קלף', ()=>{ const S=J.create(runFor(DC,2,1),2,1); assert.equal(S.askOpp,undefined); assert.equal(J.create(runFor(DC,1,1),1,1).askOpp,0); });
t('6: כל סימון של בוס: אין לבוס Opportunity Attack, ומי שמגיע אליו יכול לתקוף ואז לצאת', ()=>{ see(true); let marks=0, reach=0;
  for(const fi of [2,3]) for(let g=0;g<600;g++) game(fi,g*7919+17,{ foe:brain, me:S=>{ const z=S.zones.find(z=>DC.zones[z.id].warn); if(z){ marks++; assert.ok(E.has(S.p[z.src],'noReact')); const x=DC.monsters.hitLeave(S,E,0,z.src,z.cells,E.moveBlocked(S,0)?0:E.left(S.p[0])); if(x.near&&!E.moveBlocked(S,0)){ reach++; assert.ok(x.ok,`קרב ${fi+1}, seed ${g*7919+17}: אי אפשר לתקוף ולצאת`); } } hero(S); } });
  see(false); assert.ok(marks>1500&&reach>800,marks+' '+reach); });
console.log(`${n} בדיקות של 0.14.2 עברו`);
