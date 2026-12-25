// סיבות ל-Advantage ול-Disadvantage: כל סיבה לבד, שתיים יחד וביטול הדדי. node whytest.mjs
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict'; import { ORDER } from './sim.mjs';
for(const f of [...ORDER,'strings.js']) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),{filename:f});
const E=DC.engine, S_=DC.str; let n=0; const t=(name,f)=>{ f(); n++; };
const P=(x,y)=>y*4+x;
// ברירת מחדל: Rogue ב-(1,4), Wizard ב-(1,1), בלי עמודים
const mk=(o={})=>{ const S=E.create({seed:o.seed||1,first:0,cls:o.cls||['rogue','wizard'],log:1,pillars:[]}); S.p.forEach((p,i)=>{ p.lvl=10; p.hp=p.max=500; p.slots=4; p.hand=[]; p.started=1; p.pos=(o.pos||[P(1,4),P(1,1)])[i]; });
  const add=(w,l)=>(l||[]).forEach(id=>S.p[w].st.push({id,n:3,left:0,src:1-w,dc:10})); add(0,o.me); add(1,o.foe); return S; };
const NEAR=[P(1,3),P(1,2)], melee={ kind:'melee', by:'weapon' }, ranged={ kind:'ranged', by:'weapon' };
const why=(o,op=melee)=>{ const S=mk(o); return [S_.edgeText(E.edgeWhy(S,0,1,op).adv.length||E.edgeWhy(S,0,1,op).dis.length?E.edgeWhy(S,0,1,op):null),E.edge(S,0,1,op)]; };
const is=(o,text,m,op)=>assert.deepEqual(why(o,op),[text,m]);
t('בלי סיבה: אין טקסט',()=>{ is({},'',0); is({},'',0,ranged); });
t('כל סיבה לבד',()=>{
  is({pos:NEAR},'Disadvantage: היריב צמוד',-1,ranged); is({pos:NEAR},'',0,melee);
  for(const [id,x] of [['hidden','Hide'],['aimed','Steady Aim'],['unseen','Eversmoking Bottle'],['invisible','Greater Invisibility']]) is({me:[id]},`Advantage: ${x}`,1);
  for(const [id,x] of [['blinded','Blinded'],['poisoned','Poisoned'],['restrained','Restrained']]) is({me:[id]},`Disadvantage: ${x}`,-1);
  is({foe:['smoke']},'Disadvantage: Smoke',-1); is({foe:['invisible']},'Disadvantage: Greater Invisibility',-1);
  is({foe:['blinded']},'Advantage: המטרה Blinded',1); is({foe:['restrained']},'Advantage: המטרה Restrained',1);
  is({foe:['prone']},'Advantage: המטרה Prone',1,melee); is({foe:['prone']},'Disadvantage: המטרה Prone',-1,ranged);
  is({foe:['spellguard']},'Disadvantage: Spellguard Shield',-1,{kind:'ranged',by:'spell'}); is({foe:['spellguard']},'',0,ranged);
  is({cls:['wizard','fighter']},'Advantage: שריון מתכת',1,{kind:'melee',by:'spell',advMetal:1});
});
t('שתי סיבות באותו כיוון',()=>{ is({pos:NEAR,foe:['smoke']},'Disadvantage: היריב צמוד, Smoke',-1,ranged); is({me:['hidden'],foe:['blinded']},'Advantage: Hide, המטרה Blinded',1); is({me:['blinded','poisoned']},'Disadvantage: Blinded, Poisoned',-1); });
t('ביטול הדדי: קובייה אחת, ושתי הסיבות כתובות',()=>{ is({me:['hidden'],foe:['smoke']},'Advantage (Hide) ו-Disadvantage (Smoke) מבטלים זה את זה',0); is({pos:NEAR,me:['hidden']},'Advantage (Hide) ו-Disadvantage (היריב צמוד) מבטלים זה את זה',0,ranged);
  is({me:['hidden','aimed','poisoned'],foe:['smoke']},'Advantage (Hide, Steady Aim) ו-Disadvantage (Poisoned, Smoke) מבטלים זה את זה',0); });
t('מכה של משהו ששלחת (summon): רק מצבים של המטרה',()=>{ is({pos:NEAR,me:['hidden','poisoned']},'',0,{kind:'ranged',by:'spell',summon:1}); is({foe:['blinded']},'Advantage: המטרה Blinded',1,{...melee,summon:1}); });
t('האירוע roll נושא את אותן סיבות, ומספר הקוביות מתאים',()=>{ for(const [o,len,has] of [[{me:['hidden']},2,1],[{me:['hidden'],foe:['smoke']},1,1],[{},1,0]]){ const S=mk({...o,pos:NEAR}); DC.ai.drive(E.act(S,{k:'x',id:'shortsword'}),S); const e=S.ev.find(x=>x.t==='roll'); assert.equal(e.d.length,len); assert.equal(!!e.ed,!!has); } });
t('Save: Restrained, Spellguard, Potion of Speed, וביטול',()=>{ const sv=(me,stat)=>S_.edgeText(E.saveWhy(mk({me}),0,stat));
  assert.equal(sv(['restrained'],'dex'),'Disadvantage: Restrained'); assert.equal(sv(['restrained'],'con'),''); assert.equal(sv(['spellguard'],'wis'),'Advantage: Spellguard Shield'); assert.equal(sv(['haste'],'dex'),'Advantage: Potion of Speed'); assert.equal(sv(['haste','restrained'],'dex'),'Advantage (Potion of Speed) ו-Disadvantage (Restrained) מבטלים זה את זה'); });
t('Opportunity Attack ב-Prone: Disadvantage: Prone, רק ב-Opportunity Attack',()=>{ const S=mk({pos:NEAR,foe:['prone']}), op=E.oppOf(S.p[1]).op; assert.equal(S_.edgeText(E.edgeWhy(S,1,0,op,1)),'Disadvantage: Prone'); assert.equal(E.edge(S,1,0,op,1),-1); assert.equal(E.edge(S,1,0,op),0);
  for(const lvl of [1,7]){ S.p[1].lvl=lvl; assert.equal(E.edge(S,1,0,E.oppOf(S.p[1]).op,1),-1); } });
t('Opportunity Attack ב-Prone בתוך משחק: שתי קוביות, והנמוכה נבחרת',()=>{ const S=mk({pos:NEAR,foe:['prone']}); const m=E.moves(S,0).find(m=>m.oa); DC.ai.drive(E.act(S,{k:'m',to:m.to}),S); const e=S.ev.find(x=>x.t==='roll'); assert.equal(e.d.length,2); assert.equal(e.r,Math.min(...e.d)); assert.equal(S_.edgeText(e.ed),'Disadvantage: Prone'); });
t('Prone ביחד עם סיבה אחרת, וביטול',()=>{ const S=mk({pos:NEAR,me:['smoke'],foe:['prone']}), op=E.oppOf(S.p[1]).op; assert.equal(S_.edgeText(E.edgeWhy(S,1,0,op,1)),'Disadvantage: Prone, Smoke');
  const T=mk({pos:NEAR,foe:['prone','hidden']}); assert.equal(S_.edgeText(E.edgeWhy(T,1,0,op,1)),'Advantage (Hide) ו-Disadvantage (Prone) מבטלים זה את זה'); });
t('היריב חוזר להיזהר פחות: Opportunity Attack של Prone שוקל פחות',()=>{ const S=mk({pos:NEAR}), a=E.oaCost(S,1,0), m=E.moves(S,0).find(m=>m.oa).cost; S.p[1].st.push({id:'prone',n:0,left:0,src:0}); assert.ok(E.oaCost(S,1,0)<a); assert.ok(E.moves(S,0).find(m=>m.oa).cost<m); });
console.log(n+' בדיקות של סיבות Advantage/Disadvantage עברו');
