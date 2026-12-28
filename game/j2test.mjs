// מסע 2, כללים: הלוח של קרב 1, ה-Kobold, ‏Pack Tactics, ‏ADV מול הטלות אמיתיות, שני ההסברים קורים, והשמירה מחזיקה קרבות שייבנו אחר כך. node j2test.mjs
import { files, load } from './journeysim.mjs';
const DC=load(await files()), E=DC.engine, A=DC.ai, J=DC.journey2; let n=0, bad=0; const ok=(x,t)=>{ n++; if(!x){ bad++; console.log('✗ '+t); } };
const K=DC.classes.kobold, mk=(s,o)=>J.create(J.newRun(),0,s,o||{}), drive=g=>A.drive(g[0],g[1]);
ok(K.hp===12&&K.ac===13&&K.monster,'Kobold: 12 HP, ‏AC 13'); ok(K.actions.find(a=>a.id==='toss').range===2,'זריקה עד טווח 2');
ok(J.FIGHTS.length===6&&J.FIGHTS.filter(f=>!f.soon).length===5&&J.FIGHTS[3].mini===1&&J.newRun().id==='j2','6 קרבות, חמישה פתוחים, קרב 4 מיני בוס');
for(let s=0;s<200;s++){ const S=mk(s*31+1); ok(S.p.length===4&&S.p[0].lvl===3&&S.p.every(P=>!S.pillars.includes(P.pos))&&new Set(S.p.map(P=>P.pos)).size===4&&S.p[0].hand.includes('handaxe')&&S.p.slice(1).every(P=>E.dist(P.pos,S.p[0].pos)>1),'לוח פתיחה '+s); }
// Pack Tactics: רק עם חבר חי שצמוד למטרה. ‏put = גיבור, ואז 3 Kobolds
const put=(...c)=>{ const S=mk(5); S.pillars=[]; c.forEach((p,i)=>{ S.p[i].pos=p; }); return S; };
const has=(S,w)=>J.adv(S,E,w,0); let S=put(13,9,0,3); ok(!has(S,1),'לבד: בלי ADV'); S=put(13,9,12,3); ok(has(S,1)&&has(S,2),'שניים צמודים: ADV לשניהם'); S.p[2].hp=0; ok(!has(S,1),'חבר שנפל לא נחשב'); S=put(13,9,7,3); ok(!has(S,1)&&has(S,2),'חבר בטווח 2: רק הוא מקבל'); S=put(13,9,5,3); ok(!has(S,2),'חבר על הקו: אין זריקה ואין תג'); S=put(17,16,1,0); ok(!has(S,2),'מרחוק מדי: בלי תג');
S=put(13,9,12,3); S.p[0].hp=0; ok(!has(S,1),'הגיבור נפל: בלי תג');
// תזוזה מורידה את התג
S=put(13,9,12,0); S.p[0].pos=19; ok(![1,2,3].some(w=>has(S,w)),'הגיבור התרחק: אין ADV');
// משחקים שלמים: כל התקפה של Kobold היא ב-ADV בדיוק כשהתג היה דלוק לפניה, ושני ההסברים קורים
let adv=0, axe=0, N=400, shots=0, packs=0, over=0; for(let g=0;g<N;g++){ const S=mk(g*7919+17); let a=0,x=0,t=0; const chk=()=>{ if(S.over!==null||S.turn!==0) return; if(S.p.some((P,w)=>w&&has(S,w))) a=1; if(S.p[0].b&&S.p[0].hand.includes('handaxe')&&S.p.some((P,i)=>i&&P.hp>0&&E.dist(P.pos,S.p[0].pos)===1)) x=1; };
  while(S.over===null&&t++<200){ const w=S.turn; A.drive(E.begin(S),S); if(S.over!==null) break; chk(); if(w){ for(const c of K.brain(S,E)){ if(c.k!=='m'){ const on=has(S,w), re=E.clone(S); re.ev=[]; A.drive(E.act(re,c),re); const r=re.ev.find(e=>e.t==='roll'&&e.w===w); if(r){ shots++; packs+=on; if((r.m>0)!==on&&bad<5) ok(false,'התג לא תואם את ההטלה '+JSON.stringify(r).slice(0,300)); } } A.drive(E.act(S,c),S); if(S.over!==null) break; } } else for(let i=0;i<12&&S.over===null;i++){ const c=A.normal(S,0); if(!c||c.k==='e') break; A.drive(E.act(S,c),S); chk(); } if(S.over===null) A.drive(E.finish(S),S); }
  adv+=a; axe+=x; over+=S.over===null; ok(S.p[0].lvl===3,'הרמה נשארת 3'); }
ok(!over,'כל קרב נגמר'); ok(shots>1000,'נבדקו הטלות: '+shots); ok(packs/shots>.5,'רוב ההתקפות יחד עם חבר: '+(packs/shots).toFixed(2)); ok(adv/N>.97&&axe/N>.97,`שני המצבים קורים: ${adv}, ${axe} מתוך ${N}`);
// התקדמות: ניצחון, והזדמנות שנייה אחת
let r=J.newRun(); J.won(r); ok(r.next===1&&!r.over,'ניצחון מקדם'); r=J.newRun(); J.won(r); for(let i=0;i<5;i++) J.lost(r); ok(r.next===1&&!r.over,'אחרי כל הפסד אותו קרב');
console.log(bad?bad+' נכשלו':`${n} עברו (${shots} הטלות, ${Math.round(100*packs/shots)}% ב-Advantage, הסברים ${adv}/${axe} מתוך ${N})`); process.exitCode=bad?1:0;
