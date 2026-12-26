// כללי המסע: קרבות, פרסים, שמירה, והמהלך המסומן שמחכה ל-Ogre. node journeytest.mjs
import { readFileSync } from 'fs';
import vm from 'vm';
import assert from 'assert/strict';
const ORDER=['registry.js','data/statuses.js','data/fighter.js','data/wizard.js','data/rogue.js','data/cleric.js','engine.js','ai.js','data/monsters.js','journey.js'];
vm.runInThisContext(ORDER.map(f=>readFileSync(new URL('./src/'+f,import.meta.url),'utf8')).join('\n'));
const DC=globalThis.DC, E=DC.engine, J=DC.journey, A=DC.ai;
let n=0; const t=(name,f)=>{ try{ f(); n++; }catch(e){ console.log('✕ '+name+': '+e.message); process.exitCode=1; } };
const run=(got=[])=>({ ...J.newRun(), got });
t('1 נגד 1: המפלצות לא ברשימת הדמויות של המשחק הרגיל', ()=>assert.deepEqual(Object.keys(DC.classes).filter(c=>!DC.classes[c].monster),['fighter','wizard','rogue','cleric']));
t('קרב 1: רמה 1, ‏48 HP, רק Heavy Strike ו-Handaxe, ‏3 Goblins', ()=>{ for(let s=1;s<200;s++){ const S=J.create(run(),0,s), P=S.p[0];
  assert.equal(P.lvl,1); assert.equal(P.cap,1); assert.equal(P.hp,48); assert.equal(S.turn,0); assert.deepEqual(S.p.map(q=>q.cls),['fighter','goblin','goblin','archer']);
  assert.ok(P.hand.concat(P.deck).every(c=>c==='heavy'||c==='handaxe')); assert.equal(P.hand.length+P.deck.length,20);
  assert.equal(new Set(S.p.map(q=>q.pos)).size,4); assert.ok(S.p.every(q=>!(S.wall>>q.pos&1)),'על עמוד, seed '+s); } });
t('קרב 2: רמה 3, ‏Brace ו-Shield Slam ביד, ה-Wizard ברמה 3 עם 76% HP, עד רמה 10', ()=>{ for(let s=1;s<200;s++){ const S=J.create(run(),1,s), [P,Q]=S.p;
  assert.equal(P.lvl,3); assert.ok(P.hand.includes('brace')&&P.hand.includes('slam')); assert.equal(P.hand.length,DC.rules.handFirst);
  assert.equal(Q.lvl,3); assert.equal(Q.cap,10); const C=DC.classes.jwizard; assert.equal(Q.max,Math.round((C.hp+2*C.hpUp)*.76)); assert.ok(!Q.hand.concat(Q.deck).some(c=>c==='shieldspell'||c==='mirror')); } });
t('מסע 1 בלי בחירת שיפורים: ניצחון מקדם, ושיפור שנבחר בעבר לא נחשב', ()=>{ assert.equal(J.PICK,0); const r=J.newRun(); J.won(r); assert.equal(r.pick,null); assert.equal(r.next,1);
  const a=J.create(run(),1,7).p[0], b=J.create(run(['hp','shield','boots']),1,7).p[0]; assert.deepEqual(b,a); });
const withPick=f=>()=>{ J.PICK=1; try{ f(); }finally{ J.PICK=0; } };
t('שיעור: תורות 1-3 קבועים, אותו דבר בכל seed', ()=>{ const at=s=>{ const S=J.create(run(),0,s,{ lesson:1 }); return JSON.stringify([S.pillars,S.p.map(q=>q.pos),S.p[0].hand,S.p[0].deck]); }; assert.equal(at(1),at(999)); const S=J.create(run(),0,3,{ lesson:1 }); assert.ok(J.scripted(S)); assert.ok(S.p.every(q=>!(S.wall>>q.pos&1))); assert.ok(!J.create(run(),0,3).les); });
t('שיפורים (תשתית)', withPick(()=>{ const at=(got,fi=1)=>J.create(run(got),fi,7), base=at([]), P=base.p[0];
  assert.equal(at(['hp']).p[0].max,P.max+10); assert.equal(at(['card']).p[0].hand.length,P.hand.length+1);
  assert.equal(E.AC(at(['shield']).p[0]),E.AC(P)+1); const B=at(['boots']); assert.equal(E.left(B.p[0]),E.left(P)+1);
  const sw=at(['sword']); const odds=S=>{ S.p[1].pos=S.p[0].pos-4; S.wall&=~(1<<S.p[1].pos); return E.odds(S,0,DC.classes.fighter.actions.find(a=>a.id==='sword'),{t:1}).atks[0]; }; assert.equal(odds(sw).b,odds(base).b+1); }));
t('Second Wind פעמיים (תשתית)', withPick(()=>{ for(const [got,uses] of [[[],1],[['wind'],2]]){ const S=J.create(run(got),1,3), P=S.p[0], a=DC.classes.fighter.actions.find(x=>x.id==='wind'); P.hp=5;
  for(let i=0;i<uses;i++){ assert.ok(!E.spent(P,a)); A.drive(E.act(S,{k:'x',id:'wind'}),S); P.b=1; } assert.ok(E.spent(P,a)); } }));
t('ניצחון, פרס, הפסד והזדמנות שנייה', withPick(()=>{ const r=J.newRun(); J.won(r); assert.equal(r.pick,0); assert.equal(r.next,0); assert.ok(!J.take(r,'boots')); assert.ok(J.take(r,'sword')); assert.equal(r.next,1); assert.equal(J.LEVELS[r.next],3);
  J.lost(r); assert.equal(r.second,0); assert.ok(!r.over); J.lost(r); assert.ok(r.over); }));
t('שמירה: משחק שעבר JSON ממשיך אותו דבר', ()=>{ const S=J.create(run(),0,11), T=JSON.parse(JSON.stringify(S)); for(const X of [S,T]) for(let i=0;i<8&&X.over===null&&X.turn===0;i++){ const a=A.normal(X,0); if(!a||a.k==='e') break; A.drive(E.act(X,a),X); } assert.deepEqual(T.p,S.p); });
t('מהלך מסומן: mark לא פוגע, fall פוגע רק במי שנשאר', ()=>{ DC.zones.tz={ name:'tz', icon:'rock', warn:1, turns:9, text:'' };
  for(const stay of [true,false]){ const S=J.create(run(),0,5), G=S.p[1]; DC.classes.goblin.actions.push({ id:'tmark', name:'m', cost:['a'], ops:[{op:'mark',id:'tz',cells:S=>1<<S.p[0].pos}] },{ id:'tfall', name:'f', cost:['a'], ops:[{op:'fall',id:'tz',on:[{op:'auto',count:1,d:[1,1],plus:6,type:'bludgeoning'}]}] });
    try{ S.turn=1; const hp=S.p[0].hp; A.drive(E.act(S,{k:'x',id:'tmark'}),S); assert.equal(S.p[0].hp,hp); assert.equal(S.zones.length,1); assert.ok(!E.harms(S,S.zones[0],0));
      if(!stay) S.p[0].pos=S.p[0].pos%4?S.p[0].pos-1:S.p[0].pos+1; G.a=1; A.drive(E.act(S,{k:'x',id:'tfall'}),S); assert.equal(hp-S.p[0].hp,stay?7:0); assert.equal(S.zones.length,0); }
    finally{ DC.classes.goblin.actions.splice(-2); } } delete DC.zones.tz; });
// ---------- בוסים ----------
const boss=(fi,s=5)=>J.create(run(),fi,s);
t('קרבות 3 ו-4: רמות 5 ו-7, חפיסה מלאה, בוס אחד בפינה שמול', ()=>{ for(const [fi,cls,l] of [[2,'basilisk',5],[3,'ogre',7]]) for(let s=1;s<100;s++){ const S=boss(fi,s), [P,Q]=S.p; assert.equal(S.p.length,2); assert.equal(P.lvl,l); assert.equal(Q.cls,cls); assert.equal(Q.hp,DC.classes[cls].hp); assert.ok(!(S.wall>>Q.pos&1)); assert.equal(P.hand.length+P.deck.length,20); assert.equal(P.hp,P.max); assert.ok(J.FIGHTS.every(f=>!f.soon)); } });
// משחקים שלמים: הסימון תמיד תור מראש, תמיד אפשר לצאת, ופוגע רק במי שנשאר
const play=(fi,s,each)=>{ const S=boss(fi,s); let last=null; for(let n=0;n<80&&S.over===null;n++){ const w=S.turn; A.drive(E.begin(S),S); if(S.over!==null) break; if(w===1){ for(const a of DC.classes[S.p[1].cls].brain(S,E)){ each(S,a,last); A.drive(E.act(S,a),S); if(S.over!==null) break; } last=S.zones[0]||null; } else { S.p[0].hp=S.p[0].max; S.p[1].hp=S.p[1].max; each(S,null,last); for(let i=0;i<12;i++){ const a=A.normal(S,0); if(!a||a.k==='e') break; A.drive(E.act(S,a),S); } } if(S.over===null) A.drive(E.finish(S),S); } };
for(const [fi,id,does] of [[2,'gaze','eyes'],[3,'smash','raise']]) t('סימון של '+id, ()=>{ let marks=0, falls=0, two=0, prev=''; for(let s=1;s<=60;s++){ prev=''; play(fi,s,(S,a,last)=>{ const z=S.zones.find(z=>z.id===id);
  if(!a&&z){ marks++; assert.ok(E.has(S.p[1],'noReact'),'יציאה מהסימון בלי Opportunity Attack'); const P=S.p[0]; if(z.cells>>P.pos&1&&!E.has(P,'noMove')&&!P.st.some(x=>['prone','stone'].includes(x.id))) assert.ok(E.moves(S,0).some(m=>!(z.cells>>m.to&1)),'אין לאן לצאת, seed '+s);
    if(id==='gaze') for(const p of E.cellsOf(z.cells)) assert.ok(E.cover(S,S.p[1].pos,p)<2,'מבט דרך עמוד'); assert.equal(z.cells&S.wall,0); }
  if(a?.id===id){ falls++; assert.ok(last&&last.id===id,'בלי סימון מראש'); } if(a&&(a.id===id||a.id===does)){ if(a.id===prev) two++; prev=a.id; } }); } assert.ok(marks>100&&falls>100,marks+' '+falls); assert.equal(two,0); });
t('Ogre נתקע אחרי המכה: Advantage נגדו רק בתור אחד, ו-Basilisk שפוגע במבט מונע Move', ()=>{ const S=boss(3), P=S.p[0], Q=S.p[1]; S.wall=0; S.pillars=[]; P.pos=17; Q.pos=13; S.turn=1; S.zones=[{ id:'smash',src:1,cells:1<<17,hit:0 }]; const hp=P.hp; A.drive(E.act(S,{k:'x',id:'smash'}),S); assert.ok(P.hp<hp); assert.equal(E.edge(S,0,1,E.strikeOp(P)),1); A.drive(E.finish(S),S); A.drive(E.begin(S),S); A.drive(E.finish(S),S); A.drive(E.begin(S),S); assert.ok(!Q.st.some(s=>s.id==='stuck'));
  const B=boss(2); B.turn=1; B.p[1].pos=1; B.p[0].pos=5; B.wall=0; let hit=0; for(let s=0;s<60&&!hit;s++){ const C=E.clone(B); C.rng=s; C.p[1].b=1; C.zones=[{ id:'gaze',src:1,cells:1<<5,hit:0 }]; A.drive(E.act(C,{k:'x',id:'gaze'}),C); if(C.p[0].st.some(x=>x.id==='stone')){ hit=1; A.drive(E.finish(C),C); A.drive(E.begin(C),C); assert.equal(E.moves(C,0).length,0); A.drive(E.finish(C),C); assert.ok(!C.p[0].st.some(x=>x.id==='stone')); } } assert.ok(hit); });
t('ניצחון בקרב 4 מסיים את המסע', ()=>{ const r=J.newRun(); for(let i=0;i<4;i++) J.won(r); assert.equal(r.next,J.FIGHTS.length); });
console.log(process.exitCode?'נכשל':`${n} בדיקות של המסע עברו`);
