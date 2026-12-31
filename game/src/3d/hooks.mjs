// איפה התלת-ממד מתחבר לקבצים הקיימים. הקבצים עצמם לא משתנים: build.mjs 3d מחליף את השורות האלה רק בקובץ הניסיון.
// כל old חייב להופיע בדיוק פעם אחת. אם שורה השתנתה במשחק, הבנייה של הניסיון נעצרת ואומרת איזו.
export const HOOKS={
 'ui.js':[
  // המקומות על הלוח: גם בתלת-ממד הם באים מ-DC.desk (link.js מחליף שם את החישוב)
  ["const DK=DC.desk, vis=p=>TM||ME===0?p:E.N-1-p, cx=p=>desk()?","const DK=DC.desk, in3d=()=>desk()||DC.d3.on, vis=p=>TM||ME===0?p:E.N-1-p, cx=p=>in3d()?"],
  ["cy=p=>desk()?DK.at","cy=p=>in3d()?DK.at"], ["rowOf=p=>desk()?DK.box","rowOf=p=>in3d()?DK.box"],
  ["const mx=p=>desk()?","const mx=p=>in3d()?"], ["my=p=>desk()?","my=p=>in3d()?"],
  ["P=(x,y)=>{ if(!desk()) return","P=(x,y)=>{ if(!in3d()) return"],
  ["getBoundingClientRect(); if(desk()){ const q=DK.at(vis(p),.5,.35)","getBoundingClientRect(); if(in3d()){ const q=DK.at(vis(p),.5,.35)"],
  ["t.style.height=desk()?","t.style.height=in3d()?"],
  // בנייה, ציור וסימון
  ["\n  render(); if(logs.length){ const s=$('.side-log');","\n  DC.d3.build({ S, ME, J, TM }); render(); if(logs.length){ const s=$('.side-log');"],
  ["paint(); DC.duoUI.after(); J?.render(","paint(); DC.d3.sync({ V, ME, foe:FOE, stMarks }); DC.duoUI.after(); J?.render("],
  ["TM?.tags(sel); sneakTag(); edgeMarks(); }","TM?.tags(sel); sneakTag(); edgeMarks(); DC.d3.paint(); }"],
  // המהלך לפני שהאירוע מוצג, והזמן שהוא לקח יורד מההמתנות שאחריו
  ["const p=H[e.t]&&H[e.t](e); tell(e.t,e); await p; }","if(DC.d3.on){ await DC.d3.before(e,list,i); if(g!==game) return; } const p=H[e.t]&&H[e.t](e); tell(e.t,e); await p; }"],
  ["if(r.done){ flushEnds(); return tally(); }","if(r.done){ DC.d3.flush(); flushEnds(); return tally(); }"],
  ["const wait=ms=>new Promise(r=>{ const f=","const wait=(ms,own)=>new Promise(r=>{ if(!own) ms=DC.d3.pay(ms); const f="],
  // יציאה מהקרב
  ["function menu(){ game++;","function menu(){ DC.d3.off(); game++;"], ["function leave(){ game++;","function leave(){ DC.d3.off(); game++;"],
  // הקישור נפתח ישר על הקרב: ממשיך את השמור, או Fighter מול Wizard חדש
  ["shelve(); menu(); };","shelve(); menu(); const x=saved(); if(x) resume(x); else start('fighter',undefined,'wizard'); };"] ],
 'fx.js':[ ["DC.fx={ kinds:","DC.fx={ colors:C, kinds:"] ],
 'page.html':[ ["<title>Dragon Cards %V%</title>","<title>Dragon Cards 3D %V%</title>"], ['<link rel="manifest" href="manifest.webmanifest">\n',''], ['<link rel="apple-touch-icon" href="apple-touch-icon.png">\n',''] ] };
export const FILES=['glass.js','figures.js','rig.js','stage.js','marks.js','acts.js','link.js'];
export const patch=(name,text)=>{ for(const [a,b] of HOOKS[name]||[]){ const n=text.split(a).length-1; if(n!==1) throw new Error(`3d: השורה הזאת מופיעה ${n} פעמים ב-${name}, ולא פעם אחת:\n${a}`); text=text.replace(a,()=>b); } return text; };
