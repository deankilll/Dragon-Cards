// גשר בין הממשק למי שמציג או משמיע. הממשק קורא ל-tell על כל אירוע של המנוע, ועל כמה רגעים בתוך ההצגה שלו:
// rattle הקובייה מתגלגלת, land נעצרה, thud קוביות הנזק נעצרו, fly התקפה או לחש בדרך, pillar עמוד ספג, hold הריכוז החזיק, finale סוף המשחק.
// fx.js ו-sound.js נרשמים ב-hear. המנוע לא מכיר אף אחד מהם.
(function(){
const ears=[], names={};
// סוג לפי הנתונים: סוג הנזק, ואיך זה מגיע. לא לפי שם של קלף
const deep=(ops,f)=>{ for(const o of ops||[]){ if(f(o)) return o; const q=deep(o.on,f)||deep(o.fail,f); if(q) return q; } return null; };
const typeOf=o=>o&&(o.type==='none'?'web':o.type);
function sort(d){ const ops=d.ops||(d.react&&d.react.after)||(d.op?[d.op]:[]), hit=deep(ops,o=>o.op==='strike'||o.type), aim=deep(ops,o=>o.op==='save'||o.op==='atk'||o.op==='auto'||o.op==='strike'); if(!aim) return;
  names[d.name]??={ kind:hit?hit.op==='strike'?classes[d.cls||d.own].weapon.type:typeOf(hit):'debuff', melee:aim.op==='strike'||aim.kind==='melee'&&!aim.summon&&(d.range||1)<2, ...(d.shot?{ shot:d.shot }:{}) }; }
// גם הנתונים של 2 נגד 2: אותם שמות, ועוד כמה
let classes; for(const D of [DC,DC.duo].filter(Boolean)){ const { cards, statuses, granted, zones }=D; classes=D.classes;
for(const id in zones) names[zones[id].name]={ kind:zones[id].look||zones[id].type||'web', zone:1 };
for(const id in classes){ const K=classes[id]; names[K.weapon?.name]={ kind:K.weapon?.type, melee:1 }; for(const a of K.actions) sort({...a,own:id}); for(const o of K.opp||[]) if(o.op) sort(o); }
for(const l of [cards,granted]) for(const id in l) sort(l[id]);
for(const id in statuses){ const s=statuses[id]; if(s.endHurt) names[s.name]={ kind:s.endHurt.type, zone:1 }; if(s.foeTick||s.endOps) names[s.name]??={ kind:s.foeTick?s.foeTick.type:typeOf(s.endOps[0]) }; } }
DC.cues={ hear:f=>ears.push(f), kind:n=>names[n]||{ kind:'force' },
  // מצב שנכנס: הסתתרות, מגן, כבילה, חיזוק או החלשה. look = סוג אחר, מהנתונים
  state:d=>d.look?d.look:d.hush?'hide':d.noMove?'web':d.bad?'debuff':d.ac>2?'shield':'buff',
  // תקלה באפקט או בצליל לא עוצרת את המשחק
  tell:(t,e,v)=>Promise.all(ears.map(async f=>{ try{ await f(t,e,v); }catch(x){ console.error(x); } })) };
})();
