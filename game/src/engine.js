// מנוע הכללים. לא מכיר שמות של קלפים, מקצועות, מצבים או שטחים: הכול מגיע מהנתונים.
// כל פעולה היא generator שעוצר כששחקן צריך להחליט על Reaction ומקבל תשובה.
// S.p הוא רשימת דמויות. לכל דמות יש side (צד) ו-pos (משבצת), אז אפשר יותר מדמות אחת לכל צד.
(function(){
// מנוע אחד לכל גודל לוח וסט כללים: ‏DC.engine הוא 1 נגד 1 על 4×5, ו-DC.duo.engine הוא 2 נגד 2 על 5×6.
// DC כאן בפנים = סט הנתונים שהתקבל (cards, classes, statuses, granted, zones, decks, rules). עד 32 משבצות.
// TEAM (rules.team) מדליק את כל מה ששייך רק לצוות: חבר, דמות שנפלה, צורות אמיתיות לשטחים. בלי זה הכול כמו ב-1 נגד 1
function make(DC,W,H){
const { cards, classes, statuses, granted, zones } = DC, MAXLVL=10, TEAM=!!DC.rules.team;
// ---------- לוח: W רוחב על H אורך. משבצת = y*W+x ----------
const N=W*H, X=p=>p%W, Y=p=>(p/W)|0, DIRS=[[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
const at=(x,y)=>x>=0&&x<W&&y>=0&&y<H?y*W+x:-1;
const DIST=new Uint8Array(N*N), HALF=new Int32Array(N*N), TOTAL=new Int32Array(N*N), around=D=>[...Array(N)].map((_,p)=>D.map(d=>at(X(p)+d[0],Y(p)+d[1])).filter(q=>q>=0)), NB=around(DIRS);
// Move ו-Charge: רק למעלה, למטה, ימינה ושמאלה. כל השאר (טווח, צמידות, משיכה, שטחים) כולל אלכסון
const STEPS=[[0,-1],[1,0],[0,1],[-1,0]], STEP=around(STEPS);
// הקו בין שני מרכזים עובר בתוך משבצת c? נגיעה בפינה לא נחשבת
function crosses(a,b,c){ let t0=0,t1=1; for(const f of [X,Y]){ const s=f(a),d=f(b)-s,lo=f(c)-.499,hi=f(c)+.499; if(!d){ if(s<lo||s>hi) return false; continue; } let u=(lo-s)/d,v=(hi-s)/d; if(u>v)[u,v]=[v,u]; t0=Math.max(t0,u); t1=Math.min(t1,v); } return t1-t0>1e-6; }
// כמה הקו רחוק ממרכז המשבצת c. על 4×5 זה תמיד עד 0.32 או מ-0.40, ועל 5×6 עד 0.32 או מ-0.34, אז אף קו לא יושב בדיוק על שליש
const off=(a,b,c)=>{ const vx=X(b)-X(a),vy=Y(b)-Y(a); return Math.abs(vx*(Y(c)-Y(a))-vy*(X(c)-X(a)))/Math.hypot(vx,vy); };
for(let a=0;a<N;a++) for(let b=0;b<N;b++){ DIST[a*N+b]=Math.max(Math.abs(X(a)-X(b)),Math.abs(Y(a)-Y(b))); let m=0; for(let c=0;c<N;c++) if(c!==a&&c!==b&&crosses(a,b,c)){ if(off(a,b,c)<=1/3) TOTAL[a*N+b]|=1<<c; else m|=1<<c; } HALF[a*N+b]=m; }
const dist=(a,b)=>DIST[a*N+b];
// מחסה בין שתי משבצות: 0 אין, 1 Half Cover (הקו חותך את צד העמוד), 2 Total Cover (הקו עובר עד שליש משבצת ממרכז העמוד). זהה לשני הכיוונים, ואף פעם לא קיים בין משבצות צמודות
const cover=(S,a,b)=>TOTAL[a*N+b]&S.wall?2:HALF[a*N+b]&S.wall?1:0;
// איזה עמוד נותן את המחסה (הקרוב ל-a), או -1
const coverBy=(S,a,b)=>{ let m=(TOTAL[a*N+b]&S.wall)||(HALF[a*N+b]&S.wall), o=-1; const far=c=>(X(c)-X(a))**2+(Y(c)-Y(a))**2; for(;m;m&=m-1){ const c=31-Math.clz32(m&-m); if(o<0||far(c)<far(o)) o=c; } return o; };
// בצוות: דמות שעומדת (לא w עצמו) במרכז הקו מ-a ל-b, באותו חישוב של Total Cover. מחזיר אותה, או -1. מי שנפל לא נחשב
const screen=(S,w,a,b)=>TEAM?inLine(S,w,a,b):-1;
// אותו קו, בלי קשר לצוות. clear:1 על התקפה = אי אפשר לזרוק כשמישהו עומד בו
const inLine=(S,w,a,b)=>{ const m=TOTAL[a*N+b]; return m?S.p.findIndex((P,i)=>i!==w&&P.hp>0&&!within(P)&&!bodyOf(P)&&m>>P.pos&1):-1; };
// המחסה שמוסיף ל-AC ול-DEX Save: עמוד, או Half Cover מדמות. לא מצטברים. לכיוון, חסימה והסתתרות משתמשים רק ב-cover
const soft=(S,w,a,b)=>cover(S,a,b)||(screen(S,w,a,b)>=0?1:0);
// המשבצת של מי שנותן אותו
const softBy=(S,w,a,b)=>{ const o=coverBy(S,a,b); if(o>=0) return o; const i=screen(S,w,a,b); return i<0?-1:S.p[i].pos; };
// ---------- מי שהוא חלק מהזירה (body במקצוע = המשבצות שלו, fixed = לא זז ולא נופל). לכל השאר הכול לפי pos ----------
// spot = המשבצת שלו שממנה מודדים אל p: הקרובה ביותר, בקו אווירי. גם הטווח וגם המחסה נמדדים אליה. on = הוא נמצא ב-p. under = השטח m נוגע בו. maskOf = כל המשבצות שלו
// air = באוויר: המשבצות שלו פנויות לעמידה, Melee לא מגיע אליו, והוא לא צמוד לאף אחד. ירי, לחשים ושטחים על המשבצות שלו מגיעים
const bodyOf=P=>TEAM?classes[P.cls].body:undefined, fixed=P=>TEAM&&!!classes[P.cls].fixed, air=P=>!!P.ph&&classes[P.cls].air===P.ph;
const spot=(S,i,p)=>{ const b=bodyOf(S.p[i]); if(!b) return S.p[i].pos; let o=-1, v=1e9; for(const c of b){ const x=(X(p)-X(c))**2+(Y(p)-Y(c))**2; if(x<v){ v=x; o=c; } } return o; };
const on=(P,p)=>{ const b=bodyOf(P); return b?b.includes(p):P.pos===p; }, maskOf=P=>{ const b=bodyOf(P); return b?b.reduce((m,c)=>m|1<<c,0):1<<P.pos; }, under=(P,m)=>{ const b=bodyOf(P); return b?b.some(c=>m>>c&1):!!(m>>P.pos&1); };
// between = המרחק בין שתי דמויות. beside = הדמות i צמודה למשבצת p. close = שתי דמויות צמודות
const between=(S,i,j)=>dist(spot(S,i,S.p[j].pos),spot(S,j,S.p[i].pos)), beside=(S,i,p)=>!air(S.p[i])&&dist(p,spot(S,i,p))===1, close=(S,i,j)=>!air(S.p[i])&&!air(S.p[j])&&between(S,i,j)===1;
// צורות של שטח. anchor = המשבצת שמייצגת אותו, אחרי הצמדה ללוח
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const SHAPES={ line3:{ a:p=>at(clamp(X(p),1,W-2),Y(p)), c:[[-1,0],[0,0],[1,0]] }, sq2:{ a:p=>at(clamp(X(p),0,W-2),clamp(Y(p),0,H-2)), c:[[0,0],[1,0],[0,1],[1,1]] }, sq3:{ a:p=>at(clamp(X(p),1,W-2),clamp(Y(p),1,H-2)), c:[-1,0,1].flatMap(y=>[-1,0,1].map(x=>[x,y])) } };
const anchor=(shape,p)=>SHAPES[shape].a(p);
// full = הצורה המלאה, area = מה שעל הלוח עכשיו (בלי משבצות עם עמוד)
const full=(shape,p)=>{ let m=0; for(const [x,y] of SHAPES[shape].c){ const q=at(X(p)+x,Y(p)+y); if(q>=0) m|=1<<q; } return m; };
const area=(S,shape,p)=>full(shape,p)&~S.wall;
// ---------- צורות של לחש שטח מיידי (pick:'blast'), רק בצוות ----------
// from = מאיפה הלחש יוצא. to = המשבצת שנבחרה: מרכז הפיצוץ, או המשבצת הצמודה שמראה את הכיוון (8 כיוונים). u = קדימה, v = הצידה
// cone1/2/3: רוחב החרוט גדל עם המרחק. front: 3 המשבצות הצמודות באותו כיוון. line: קו ישר עד סוף הלוח. ring: כל הצמודות
const CONE={ straight:[[1,0],[2,-1],[2,0],[2,1],[3,-1],[3,0],[3,1]], slant:[[1,1],[2,1],[1,2],[2,2],[3,2],[2,3],[3,3]] };
const RAYS={ cone2:(dx,dy,s)=>CONE[s].filter(([u,v])=>Math.max(u,v)<=2), cone3:(dx,dy,s)=>CONE[s], front:(dx,dy,s)=>s==='slant'?[[1,1],[1,0],[0,1]]:[[1,-1],[1,0],[1,1]], line:(dx,dy,s)=>[...Array(Math.max(W,H))].map((_,k)=>[k+1,s==='slant'?k+1:0]) };
function burst(S,from,def,to){ const sh=def.shape; if(SHAPES[sh]) return area(S,sh,to); let m=0; if(sh==='ring'){ for(const q of NB[from]) m|=1<<q; return m&~S.wall; }
  const dx=X(to)-X(from), dy=Y(to)-Y(from), s=dx&&dy?'slant':'straight'; for(const [u,v] of RAYS[sh](dx,dy,s)){ const q=s==='slant'?at(X(from)+dx*u,Y(from)+dy*v):at(X(from)+dx*u+dy*v,Y(from)+dy*u+dx*v); if(q>=0&&q!==from&&cover(S,from,q)<2) m|=1<<q; } return m&~S.wall; }
// מי בתוך השטח: קודם יריבים, אחר כך חבר, ובסוף מי שהטיל. מי ששוכב לא נפגע
const inside=(S,w,m)=>{ const s=S.p[w].side, k=i=>i===w?2:S.p[i].side===s?1:0; return S.p.map((_,i)=>i).filter(i=>S.p[i].hp>0&&!within(S.p[i])&&under(S.p[i],m)).sort((a,b)=>k(a)-k(b)||a-b); };
// שמירה מ-0.11.1: בשטח אין full, אז מוצאים אותו לפי הצורה והמשבצות. רק כשיש תשובה אחת
function fullOf(S,z){ const sh=zones[z.id].shape; if(z.full!==undefined||!sh) return z.full||0; const o=new Set(); for(let p=0;p<N;p++){ const m=full(sh,anchor(sh,p)); if((m&~S.wall)===z.cells) o.add(m); } return o.size===1?[...o][0]:0; }
// עמוד p יורד מהלוח, והמשבצת שלו מצטרפת לכל שטח שהצורה המלאה שלו מכסה אותה. ההתמלאות עצמה לא פוגעת
// מחזיר את השטחים שהתמלאו, לתצוגה
function unwall(S,p){ const o=[]; for(const z of S.zones) if(fullOf(S,z)>>p&1&&!(z.cells>>p&1)){ z.full=fullOf(S,z); o.push(z); } S.wall&=~(1<<p); S.pillars=S.pillars.filter(q=>q!==p); for(const z of o) z.cells|=1<<p; return o.map(z=>({ id:z.id, w:z.src, cells:z.cells })); }
const cellsOf=m=>{ const o=[]; for(let i=0;i<N;i++) if(m>>i&1) o.push(i); return o; };
// ---------- קבועים מחושבים מראש: סכום ה-mod של כל היכולות שנפתחו ----------
const feat={};
function features(cls,lvl){ const f=feat[cls]; return f?f[lvl]:build(cls)[lvl]; }
function build(cls){ const F=feat[cls]=[]; for(let l=0;l<=MAXLVL;l++){ const o={hp:0,slots:0}; for(const f of classes[cls].features) if(f.lvl<=l){ o.slots+=f.slots||0; for(const m in f.mod||{}) o[m]=(o[m]||0)+f.mod[m]; } F[l]=o; } return F; }
// ---------- אקראיות עם seed ----------
function rnd(S){ let t=S.rng=(S.rng+0x6D2B79F5)|0; t=Math.imul(t^t>>>15,1|t); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }
// S.fix = קוביות שנקבעו מראש (שיעור במסע). כשאין, או כשנגמרו: אקראי
const die=(S,n)=>S.fix&&S.fix.length?S.fix.shift():1+Math.floor(rnd(S)*n);
// into = רשימה שאליה נרשמות הקוביות שיצאו, לתצוגה בלבד. k = מאיפה הן: dice, crit, st, sneak, holy
const roll=(S,d,times=1,into,k='dice',id)=>{ let s=0; const r=into?[]:null; for(let i=0;i<d[0]*times;i++){ const v=die(S,d[1]); s+=v; if(r) r.push(v); } if(r&&r.length) into.push(id?{k,id,d:[r.length,d[1]],r}:{k,d:[r.length,d[1]],r}); return s; };
// Critical Hit: קוביות של נשק או קלף מוטלות פעם אחת, ולפניהן מתווסף המקסימום שלהן (חלק נפרד, k:'max', ‏of = של איזו הטלה).
// לפני סבב DC.rules.critFull: רק חצי מהמקסימום, מעוגל למטה (half:1 על החלק)
// קוביות של יכולת מקצוע (Sneak Attack) מוטלות פעמיים, בלי מקסימום: roll עם times=2
const critRoll=(S,d,crit,into,k='dice',id)=>{ const h=S.round<DC.rules.critFull, m=crit?h?d[0]*d[1]>>1:d[0]*d[1]:0; if(m&&into) into.push({ k:'max', of:k, d:[d[0],d[1]], n:m, ...(h?{half:1}:{}), ...(id?{id}:{}) }); return m+roll(S,d,1,into,k,id); };
// איזו יכולת מתווספת לנזק. ב-Save ‏op.stat הוא של המטרה, אז מוסיפים את היכולת הראשית של מי שהטיל
const dmgStat=(P,op)=>op.op!=='save'&&op.stat||classes[P.cls].main;
// הרכב הנזק: רק כשיש מי שמציג. כל חלק מוסיף n או את סכום r. half ו-evasion הם הסכום אחרי ה-Save
const pool=S=>S.ev?[]:undefined;
function bonus(q,P,op,plus,times=1){ if(!q||!plus) return; const st=dmgStat(P,op), m=op.mod?mod(P,st):0; if(m) q.push({k:'stat',stat:st,n:m*times}); if(plus-m) q.push({k:'flat',n:(plus-m)*times}); }
const cutTo=(q,was,n,ev)=>{ if(q&&n!==was) q.push({k:ev?'evasion':'half',n}); return n; };
function shuffle(S,a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(rnd(S)*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }
const avg=d=>d[0]*(d[1]+1)/2;
// ---------- קריאת מצב ----------
function sum(P,k){ let v=features(P.cls,P.lvl)[k]||0; for(const s of P.st){ const x=statuses[s.id][k]; if(x) v+=x; } return v; }
const has=(P,k)=>{ if(features(P.cls,P.lvl)[k]) return true; for(const s of P.st) if(statuses[s.id][k]) return true; return false; };
const prof=l=>l>=9?4:l>=5?3:2;
const mod=(P,a)=>classes[P.cls].mods[a]+sum(P,a);
// up = תוספת קבועה לקרב הזה (שיפור לצוות)
const AC=P=>classes[P.cls].ac+sum(P,'ac');
const atkBonus=(P,by,stat)=>prof(P.lvl)+mod(P,stat||classes[P.cls].main)+(by==='weapon'?sum(P,'hit'):0);
const DCof=P=>8+prof(P.lvl)+mod(P,classes[P.cls].main);
const saveBonus=(P,a)=>mod(P,a)+(classes[P.cls].saves.includes(a)?prof(P.lvl):0)+(a==='dex'?sum(P,'dexSave'):a==='str'?sum(P,'strSave'):0);
// speed במקצוע = משבצות ב-Move. בלי שורה: DC.rules.speed
const baseSpeed=P=>classes[P.cls].speed??DC.rules.speed, speed=P=>Math.max(0,baseSpeed(P)+sum(P,'speed')-P.sp);
const foesOf=(S,w)=>{ const o=[], s=S.p[w].side; for(let i=0;i<S.p.length;i++) if(S.p[i].side!==s&&S.p[i].hp>0) o.push(i); return o; };
// היריב הקרוב. עם דמות אחת לכל צד זה פשוט היריב
const foe=(S,w)=>{ let b=-1; for(const i of foesOf(S,w)) if(b<0||between(S,w,i)<between(S,w,b)) b=i; return b; };
// משבצות שנשארו ב-Move. mu: כמה כבר נוצלו. root: לחש גדול סיים את ה-Move
const left=P=>P.root?0:Math.max(0,speed(P)-P.mu);
// לחש על היריב שעולה Spell Slot, גם שטח. לא תזוזה ולא חיזוק עצמי. מסיים את ה-Move
const roots=def=>!!(DC.rules.root&&def.s&&def.range&&(!def.pick||def.pick==='zone'));
const near=(S,w,pos=S.p[w].pos)=>foesOf(S,w).some(i=>beside(S,i,pos));
// בצוות גם גיבור שנפל נשאר על המשבצת שלו: עוברים דרכו, ולא עוצרים עליו. מפלצת שנפלה לא תופסת מקום
const holds=P=>!within(P)&&!air(P)&&(P.hp>0||TEAM&&!classes[P.cls].monster);
// בלוע (מצב עם inside): הדמות בתוך מי שגרם למצב (src), באותה משבצת, וזזה איתו. host מחזיר את הבולע, או -1
const within=P=>TEAM&&P.st.some(s=>statuses[s.id].inside), host=(S,w)=>{ if(!TEAM) return -1; const s=S.p[w].st.find(s=>statuses[s.id].inside); return s?s.src:-1; };
// מה שלא עובד מבפנים: תזוזה ובחירת משבצת, דחיפה ומשיכה, והתקפה שרק תופסת (type:'none')
const gutless=def=>{ const bad=l=>(l||[]).some(o=>['push','pull','slip'].includes(o.op)||o.type==='none'||bad(o.on)||bad(o.fail)); return !!def.pick||def.cost.includes('m')||bad(def.ops); };
const unitAt=(S,p)=>S.p.findIndex(P=>on(P,p)&&holds(P));
// חברים שעומדים
const matesOf=(S,w)=>{ const o=[], s=S.p[w].side; for(let i=0;i<S.p.length;i++) if(i!==w&&S.p[i].side===s&&S.p[i].hp>0) o.push(i); return o; };
const free=(S,p)=>p>=0&&!(S.wall>>p&1)&&unitAt(S,p)<0;
// בצוות: w עומד ב-p צמוד ל-q, וגם חבר שעומד צמוד ל-q, מכל כיוון. אז w יוצא ממנו בלי Opportunity Attack. מחזיר את החבר, או -1
const flank=(S,w,q,p=S.p[w].pos)=>{ if(!TEAM||!beside(S,q,p)) return -1; const i=matesOf(S,w).find(i=>close(S,i,q)); return i===undefined?-1:i; };
const emit=(S,e)=>{ if(S.ev) S.ev.push(e); return e; };
// כמה Spell Slots יש בסך הכול ברמה הזאת. P.slots הוא כמה מהם פנויים
const slotMax=P=>{ const K=classes[P.cls]; return K.slots?K.slots.start+features(P.cls,P.lvl).slots:0; };
// הקוביות של אפקט, אחרי שדרוג Cantrip ותוספות קבועות
function scaled(P,c,op){ let d=op.d?op.d.slice():null, count=op.count||1, plus=op.plus||0;
  if(c&&c.cantrip&&d) d[0]+=sum(P,'cantrip');
  if(op.mod) plus+=mod(P,dmgStat(P,op));
  if(op.by==='weapon'&&op.mod&&!op.stat) plus+=sum(P,'dmg');
  if(TEAM&&op.by==='weapon'&&!op.summon&&op.type!=='none') plus+=sum(P,'sharp');
  return { d, count, plus }; }
// ריפוי. cap = חלק מה-HP המקסימלי שמעליו הריפוי לא מעלה. lvl = כמה לכל רמה. healer = לחש ריפוי מוסיף 2 + רמת הלחש
const healParts=(P,c,op)=>{ const o=[], a=op.mod?mod(P,classes[P.cls].main):0, f=healPlus(P,c,op)-a; if(a) o.push({k:'stat',stat:classes[P.cls].main,n:a}); if(f) o.push({k:'flat',n:f}); return o; }; // הרכב הריפוי, לתצוגה בלבד
const healRoom=(P,op)=>Math.max(0,(op.cap?Math.floor(P.max*op.cap):P.max)-P.hp), healPlus=(P,c,op)=>(op.plus||0)+(op.lvl||0)*P.lvl+(op.mod?mod(P,classes[P.cls].main):0)+(op.cap&&c&&c.s&&has(P,'healer')?2+c.s:0);
function strikeOp(P){ const w=classes[P.cls].weapon; return { op:'atk', kind:'melee', by:'weapon', d:w.d, mod:1, plus:w.plus, type:w.type, count:1 }; }
// מכת נשק אחת שמצב נותן (swing). מקצוע בלי weapon מכה בנשק של ה-Opportunity Attack הראשון שלו
const swingOp=P=>{ const K=classes[P.cls]; if(K.weapon) return strikeOp(P); const o=K.opp[0]; return o.op||K.actions.find(a=>a.id===o.use).ops[0]; };
// strike ו-swing הם הפניה להתקפה של המקצוע
const realOp=(P,op)=>op.op==='strike'?strikeOp(P):op.op==='swing'?swingOp(P):op;
// ההתקפה של Opportunity Attack לפי הרמה
function oppOf(P){ const l=classes[P.cls].opp.filter(o=>o.lvl<=P.lvl).at(-1); if(l.use){ const d=classes[P.cls].actions.find(a=>a.id===l.use); return { def:d, op:d.ops[0].op==='strike'?strikeOp(P):d.ops[0] }; } return { def:l, op:l.op }; }
// על מי אפשר לכוון: יריבים. בצוות גם aid = אני או חבר, lift = חבר שנפל ועוד לא הרימו אותו. ריפוי עם תקרה רק על מי שיש לו מקום
function targetsOf(S,w,def){ if(!TEAM||!def.aid&&!def.lift) return foesOf(S,w); const o=[], s=S.p[w].side, op=def.ops&&def.ops[0]; for(let i=0;i<S.p.length;i++){ const P=S.p[i]; if(P.side===s&&(def.lift?P.hp<=0&&!P.raised:P.hp>0&&!(op&&op.cap&&healRoom(P,op)<1))) o.push(i); } return o; }
// ריפוי עם all: אני וכל חבר עד המרחק הזה, מי שיש לו מקום
const cured=(S,w,op)=>[w,...matesOf(S,w)].filter(i=>dist(S.p[w].pos,S.p[i].pos)<=op.all&&healRoom(S.p[i],op)>0);
// ---------- חוקיות ----------
function defOf(P,act){ if(act.k==='c') return cards[act.id]; if(act.k==='x') return classes[P.cls].actions.find(a=>a.id===act.id)||granted[act.id]; return null; }
const rangeOf=(P,def)=>def.range+(def.melee?sum(P,'reach'):0);
// אפשר לכוון על דמות t? place = מניחים על הלוח או שולחים משהו אחר, ואז עמוד לא חוסם
const aim=(S,w,def,t)=>{ const a=spot(S,w,S.p[t].pos), b=spot(S,t,S.p[w].pos); return def.melee&&air(S.p[t])?'air':dist(a,b)>rangeOf(S.p[w],def)?'far':!def.place&&cover(S,a,b)===2||def.clear&&inLine(S,w,a,b)>=0?'total':null; };
// מכת נשק שבאה אחרי התקפה אחרת: בטווח, ובלי עמוד באמצע
const canHit=(S,w,t)=>{ const A=S.p[w], T=S.p[t]; return !air(T)&&between(S,w,t)<=1+sum(A,'reach')&&cover(S,spot(S,w,T.pos),spot(S,t,A.pos))<2; };
// פעולה של פעם אחת: again_<id> במצב או ביכולת מוסיף שימושים
const spent=(P,def)=>(P.used[def.id]||0)>sum(P,'again_'+def.id);
// מה חוסם בלי קשר למיקום. null = אפשר
function unpaid(S,w,def){ const P=S.p[w], cost=def.cost;
  if(def.level&&def.level>P.lvl) return 'lvl';
  if(def.react) return 'react'; if(within(P)&&gutless(def)) return 'inside';
  if(def.once&&spent(P,def)) return 'used';
  if(def.perTurn&&P.tused[def.id]) return P.tused[def.id]===2?'next':'used';
  for(const c of cost) if(!P[c]) return c;
  if(P.root&&cost.includes('m')) return 'root';
  if((P.mu||P.tused.moved)&&cost.includes('m')) return 'moved';
  if(def.needsUsed&&P[def.needsUsed]) return 'has'+def.needsUsed;
  if(def.needsSt&&!has1(P,def.needsSt)) return 'needst';
  if(cost.includes('m')&&(has(P,'noMove')||speed(P)<1)) return 'stuck';
  if((cost.includes('a')&&(!P.b||P.tused.didB)||cost[0]==='b'&&(!P.a||P.tused.didA))&&has(P,'aOrB')) return 'slow';
  if(def.s&&P.slots<1) return 'slot';
  if(def.restore&&P.slots>=slotMax(P)) return 'full';
  if(def.needMate&&!matesOf(S,w).length) return 'nomate';
  if(def.ops&&def.ops[0]&&def.ops[0].cap&&(def.aid?!targetsOf(S,w,def).length:TEAM&&def.ops[0].all?!cured(S,w,def.ops[0]).length:healRoom(P,def.ops[0])<1)) return 'cap';
  return null; }
// def.hide = פעולה שמותרת רק במשבצת מוסתרת מכל היריבים: Total Cover, או כל מחסה עם sneakHalf
const hideAt=(S,w,p)=>{ const need=has(S.p[w],'sneakHalf')?1:2, F=foesOf(S,w); return F.length>0&&F.every(i=>cover(S,p,spot(S,i,p))>=need); };
// null אם אפשר, אחרת סיבה. t = על מי
function blocked(S,w,def,t){ const r=unpaid(S,w,def); if(r) return r; const P=S.p[w];
  if(def.hide&&!hideAt(S,w,P.pos)) return 'nocover';
  if(def.pick) return spots(S,w,def).length?null:def.pick==='pillar'?'pillar':def.pick==='blast'?'far':def.pick==='charge'?(near(S,w)?'near':'line'):def.shade?'shade':def.beside?'beside':def.pick==='winch'?'winch':'spot';
  if(def.aid||def.lift){ const L=targetsOf(S,w,def); if(t!==undefined) return L.includes(t)?aim(S,w,def,t):'target'; return !L.length?'target':L.some(i=>!aim(S,w,def,i))?null:'far'; }
  if(def.range){ if(t===undefined) t=foe(S,w); return t<0?'far':aim(S,w,def,t); }
  return null; }
const moveBlocked=(S,w)=>{ const P=S.p[w]; return within(P)?'inside':!P.m?'m':P.root?'root':has(P,'noMove')||speed(P)<1?'stuck':left(P)<1?'m':null; };
// משבצות שאפשר לבחור לפעולה. zone: שטח, tele/leap: לאן עוברים, charge: איפה עוצרים
function spots(S,w,def){ const P=S.p[w], o=[];
  if(def.pick==='zone'){ const sh=zones[def.zone].shape, seen={}; for(let p=0;p<N;p++){ const a=anchor(sh,p); if(seen[a]) continue; seen[a]=1; const m=area(S,sh,a); if(cellsOf(m).some(c=>dist(P.pos,c)<=def.range)) o.push({ to:a, cells:m }); } }
  // לחש שטח מיידי: רק מקום שיש בו לפחות יריב אחד. hit = כל מי שייפגע, גם חבר וגם מי שמטיל
  else if(def.pick==='blast'){ const add=to=>{ const m=burst(S,P.pos,def,to), hit=inside(S,w,m); if(hit.length&&S.p[hit[0]].side!==P.side) o.push({ to, cells:m, hit }); };
    if(def.shape==='ring') add(P.pos); else if(SHAPES[def.shape]){ const seen={}; for(let p=0;p<N;p++){ const a=anchor(def.shape,p); if(seen[a]) continue; seen[a]=1; if(cellsOf(area(S,def.shape,a)).some(c=>dist(P.pos,c)<=def.range)) add(a); } } else for(const q of NB[P.pos]) add(q); }
  else if(def.pick==='pillar') return fallSpots(S,P.pos,def.fall);
  else if(def.pick==='winch') return winches(S).filter(p=>dist(P.pos,p)===1).map(to=>({ to }));
  else if(def.pick==='charge'){ if(near(S,w)) return o; const n=speed(P)+1, F=foesOf(S,w); for(const [dx,dy] of STEPS){ const path=[]; for(let k=1;k<=n;k++){ const q=at(X(P.pos)+dx*k,Y(P.pos)+dy*k);
      // בצוות רצים דרך חבר, ואם שני יריבים צמודים לנקודת העצירה בוחרים את מי תוקפים (ts)
      if(TEAM){ if(q<0||S.wall>>q&1||F.some(i=>on(S.p[i],q)&&holds(S.p[i]))) break; path.push(q); const ts=free(S,q)?F.filter(i=>beside(S,i,q)):[]; if(ts.length) o.push({ to:q, path:path.slice(), t:ts[0], ts }); continue; }
      if(!free(S,q)) break; path.push(q); const t=F.find(i=>dist(q,S.p[i].pos)===1); if(t!==undefined) o.push({ to:q, path:path.slice(), t }); } } }
  // shade: רק למשבצת עם Total Cover מכל היריבים
  // beside: רק למשבצת שצמודה לחבר שעומד
  else { const F=foesOf(S,w), M=def.beside?matesOf(S,w):null; for(let p=0;p<N;p++) if(p!==P.pos&&dist(P.pos,p)<=def.range&&free(S,p)&&(!M||M.some(i=>dist(p,S.p[i].pos)===1))&&(!def.shade||F.every(i=>cover(S,p,spot(S,i,p))===2))) o.push({ to:p }); }
  return o; }
// עמוד צמוד למשבצת a נופל ממנה והלאה, על עד n משבצות. עמוד אחר או סוף הלוח עוצרים
function fallSpots(S,a,n){ const o=[]; for(const p of NB[a]) if(S.wall>>p&1){ let m=0; const dx=X(p)-X(a), dy=Y(p)-Y(a); for(let k=1;k<=n;k++){ const q=at(X(p)+dx*k,Y(p)+dy*k); if(q<0||S.wall>>q&1) break; m|=1<<q; } if(m) o.push({ to:p, cells:m }); } return o; }
// נזק צפוי מכניסה לשטח. לבחירת מסלול ול-AI
const zoneHarm=z=>{ const d=zones[z.id]; const h=d.harm?d.harm:d.d?avg(d.d)*(d.save?.75:1):8; return d.cap?Math.min(h,d.cap-(z.dealt||0)):h; };
// foes: שטח שפוגע רק ביריבים של מי שהניח אותו. warn: סימון בלבד של מהלך שמגיע (op ‏mark), לא פוגע ולא מפריע לעבור
const harms=(S,z,w)=>!zones[z.id].warn&&!(zones[z.id].foes&&S.p[z.src].side===S.p[w].side);
const zonesAt=(S,p)=>S.zones.filter(z=>z.cells>>p&1);
// לאן אפשר ללכת, ובאיזה מסלול. בין כמה מסלולים לאותה משבצת נבחר הכי פחות מסוכן
// אפשר לפצל: כל תזוזה מורידה מ-left(P), עד שנגמרות המשבצות. מחזיר {to, cost, oa, n}; n = כמה משבצות, oa = מי יקבל Opportunity Attack (0 = אף אחד)
function moves(S,w){ if(moveBlocked(S,w)) return []; const P=S.p[w]; return roam(S,w,left(P),has(P,'safe')?[]:foesOf(S,w).filter(i=>S.p[i].r&&!fixed(S.p[i])&&!has(S.p[i],'noReact'))); }
// לאן מגיעים ב-n משבצות. F = מי שיכול לבצע Opportunity Attack. busy = משבצות של חבר ושל מי שנפל: עוברים דרכן ולא עוצרים. מי שלא זז (fixed) חוסם את כל המשבצות שלו גם לחברים שלו
function roam(S,w,n,F){ const P=S.p[w], best=new Array(N); let occ=S.wall, busy=0; for(const Q of S.p) if(!holds(Q)) continue; else if(TEAM&&!fixed(Q)&&(Q.hp<=0||Q!==P&&Q.side===P.side)) busy|=1<<Q.pos; else if(Q.hp>0) occ|=maskOf(Q);
  let cur=[{p:P.pos,c:0,o:0,b:null,n:0}];
  for(let k=0;k<n;k++){ const nx=[], ix={}; for(const s of cur){ const nb=STEP[s.p]; for(let j=0;j<nb.length;j++){ const q=nb[j]; if(occ>>q&1) continue; let c=s.c+.01, o=s.o;
      for(const i of F){ const fp=S.p[i].pos; if(!(o>>i&1)&&dist(s.p,fp)===1&&dist(q,fp)>1&&flank(S,w,i,s.p)<0){ o|=1<<i; c+=oaCost(S,i,w); } }
      for(const z of S.zones) if((z.cells>>q&1)&&!(z.cells>>s.p&1)&&!(z.hit>>w&1)&&harms(S,z,w)) c+=zoneHarm(z);
      const key=q+o*N, e=ix[key]; if(e){ if(e.c<=c) continue; e.c=c; e.b=s; } else nx.push(ix[key]={p:q,c,o,b:s,n:k+1}); } }
    for(const s of nx){ if(busy>>s.p&1) continue; const b=best[s.p]; if(!b||s.c<b.c) best[s.p]=s; } cur=nx; }
  const out=[]; for(let q=0;q<N;q++){ const s=best[q]; if(s) out.push({to:q,cost:s.c,oa:s.o,n:s.n,s}); } return out; }
const pathOf=m=>{ const o=[]; for(let s=m.s;s.b;s=s.b) o.unshift(s.p); return o; };
// שטחים שהתזוזה תפגע דרכם: בכניסה או בסיום התור שם. מי שכבר נפגע בתור הזה לא ייפגע שוב
function moveZones(S,w,m){ const o=[]; let prev=S.p[w].pos; for(const q of pathOf(m)){ for(const z of S.zones) if((z.cells>>q&1)&&!(z.cells>>prev&1)&&!(z.hit>>w&1)&&harms(S,z,w)&&!o.includes(z.id)) o.push(z.id); prev=q; } for(const z of zonesAt(S,m.to)) if(!zones[z.id].enter&&!(z.hit>>w&1)&&harms(S,z,w)&&!o.includes(z.id)) o.push(z.id); return o; }
function legal(S,w){ const P=S.p[w], out=[], seen={}, F=foesOf(S,w); if(P.hp<=0) return out;
  const add=(k,id,def)=>{ if(unpaid(S,w,def)||def.hide&&!hideAt(S,w,P.pos)) return; if(def.pick) for(const s of spots(S,w,def)){ if(s.ts&&s.ts.length>1) for(const t of s.ts) out.push({k,id,to:s.to,t}); else out.push({k,id,to:s.to}); } else if(def.range){ for(const t of def.aid||def.lift?targetsOf(S,w,def):F) if(!aim(S,w,def,t)) out.push({k,id,t}); } else out.push({k,id}); };
  for(const id of P.hand) if(!seen[id]){ seen[id]=1; add('c',id,cards[id]); }
  for(const a of classes[P.cls].actions) if(a.lvl<=P.lvl) add('x',a.id,a);
  for(const s of P.st){ const g=statuses[s.id].grant; if(g) add('x',g,granted[g]); } for(const g of extras(S,w)) add('x',g,granted[g]);
  for(const m of moves(S,w)) out.push({k:'m',to:m.to});
  return out; }
// כננות (S.winch, משבצות של עמודים): פתוחות רק כשיריב באוויר. S.pulled = אלה שכבר נמשכו ונשארות משוכות. extras = פעולות שהקרב עצמו נותן ל-w
const winches=S=>S.winch&&S.p.some(P=>P.hp>0&&air(P))?S.winch.filter(p=>!S.pulled.includes(p)):[], extras=(S,w)=>S.winch&&foesOf(S,w).some(i=>air(S.p[i]))?['winch']:[];
// ---------- מצבים, שטחים וריכוז ----------
// מי שלא זז ולא נופל (fixed): מצב שרק עוצר, מאט, מפיל או לוקח Reaction לא נדבק אליו
const shrugs=d=>!!(d.noMove||d.stand||!d.ac&&(d.speed<0||d.noReact)), immune=(P,id)=>fixed(P)&&!!statuses[id].bad&&shrugs(statuses[id]);
// zone = המצב הגיע משטח, ונעלם כשהשטח נעלם או כשיוצאים ממנו
// בצוות: מי שכבר נפל לא מקבל מצב
function addSt(S,w,id,src,dc,zone){ const P=S.p[w], d=statuses[id]; if(TEAM&&P.hp<=0) return; if(immune(P,id)){ emit(S,{t:'immune',w,id}); return; } P.st=P.st.filter(s=>s.id!==id); P.st.push({ id, n:d.n||0, left:d.images||0, src, dc:dc||0, ...(zone?{zone}:{}) }); // פעולה שמצב נותן (Arcane Hand, ‏Spiritual Weapon) מתחילה בתור הבא, לא בתור של ההטלה
  if(TEAM&&d.tmp) P.tmp=Math.max(P.tmp,d.tmp);
  if(d.grant&&w===S.turn) P.tused[d.grant]=2; emit(S,{t:'st',w,id,...(TEAM?{src}:{})}); } // src: התצוגה שואלת מי הטיל (Help)
function rmSt(S,w,id){ const P=S.p[w]; if(P.st.some(s=>s.id===id)){ P.st=P.st.filter(s=>s.id!==id); if(TEAM&&statuses[id].tmp) P.tmp=0; emit(S,{t:'unst',w,id});
  for(const Q of S.p) if(Q.conc&&Q.conc.id===id&&Q.conc.on===w){ Q.conc=null; emit(S,{t:'conc',w:S.p.indexOf(Q),id:null}); } } }
function endConc(S,w){ const c=S.p[w].conc; if(!c) return; S.p[w].conc=null; emit(S,{t:'conc',w,id:null});
  if(c.zone){ S.zones=S.zones.filter(z=>!(z.id===c.id&&z.src===w)); emit(S,{t:'unzone',w,id:c.id}); S.p.forEach((P,i)=>{ for(const s of P.st.slice()) if(s.zone===c.id&&s.src===w) rmSt(S,i,s.id); }); }
  else rmSt(S,c.on,c.id); }
// ---------- גלגולים ----------
function d20(S,adv,dis){ const a=die(S,20); if(!!adv===!!dis) return { r:a, d:[a], m:0 }; const b=die(S,20); return { r:adv?Math.max(a,b):Math.min(a,b), d:[a,b], m:adv?1:-1 }; }
// why = {name, free}: מה הפעיל את ה-Save. מחזיר את האירוע; מי שקרא מוסיף לו dmg או fx לפני שהוא מוצג
// why.cov = תוספת של מחסה. saved = בלי המחסה זה היה נכשל
function save(S,w,stat,dc,quiet,check,why){ const P=S.p[w], cov=why&&why.cov||0; let b=(check?mod(P,stat)+(stat==='str'?sum(P,'strSave'):0):saveBonus(P,stat))+cov;
  const y=saveWhy(S,w,stat), base=b; let x=d20(S,y.adv.length,y.dis.length), bl=check?0:blessed(S,P); b+=bl; let ok=x.r+b>=dc;
  let e=emit(S,{t:'save',w,stat,...x,b,dc,need:dc-b,ok,quiet,check,...(bl?{bl}:{}),...why,...told(y)});
  if(!ok&&!quiet&&!check&&has(P,'reroll')&&!P.used.reroll){ P.used.reroll=1; e.re=1; x=d20(S,y.adv.length,y.dis.length); bl=blessed(S,P); b=base+bl; ok=x.r+b>=dc; e=emit(S,{t:'save',w,stat,...x,b,dc,need:dc-b,ok,again:1,...(bl?{bl}:{}),...why,...told(y)}); }
  if(cov&&ok&&x.r+b-cov<dc){ e.saved=1; if(S.stat&&S.stat.cover) S.stat.cover(w,'dex'); }
  return e; }
// הנזק אחרי Save. half = הצלחה נותנת חצי. עם Evasion על DEX Save כזה: הצלחה 0, כישלון חצי
function halved(P,e,n,half){ if(half&&e.stat==='dex'&&has(P,'evasion')){ e.ev=1; return e.ok?0:n>>1; } return e.ok?half?n>>1:0:n; }
// Half Cover ומעלה: +2 ל-DEX Save, לפי הקו ממי שהטיל. a = המשבצת שלו
const dexCover=(S,src,w,stat)=>stat==='dex'&&soft(S,src,spot(S,src,S.p[w].pos),spot(S,w,S.p[src].pos))?DC.rules.cover:0;
// ---------- Reaction ----------
// from = מי פגע. קלף Reaction עם range עובד רק עליו, ורק בטווח
// atk = הנזק הגיע מהתקפה. קלף עם react.atk עובד רק אז
function reactions(S,w,on,from,atk){ const P=S.p[w]; if(!P.r||has(P,'noReact')) return []; const o=[];
  for(const id of P.hand){ const c=cards[id]; if(c.react&&(!on||c.react.on===on)&&c.level<=P.lvl&&(!c.s||P.slots>0)&&!o.includes(id)&&!(c.react.atk&&on&&!atk)&&!(c.range&&on&&(from===undefined||TEAM&&S.p[from].side===P.side||aim(S,w,c,from)))) o.push(id); } return o; }
// פגעו ב-w, ויש לו ביד קלף תגובה לפגיעה (Shield) שלא יוצע. רק לדיווח: למה
const has1=(P,id)=>P.st.some(s=>s.id===id);
function noReact(S,w,crit,total,ac){ const P=S.p[w], id=P.hand.find(id=>{ const c=cards[id]; return c.react&&c.react.on==='hit'&&c.level<=P.lvl; }); if(!id) return; const c=cards[id], up=ac+(has1(P,c.react.st)?0:statuses[c.react.st].ac||0);
  const why=crit?'crit':total>=up?'ac':!P.r||has(P,'noReact')?'react':c.s&&P.slots<1?'slot':null; if(why) emit(S,{t:'noreact',w,id,why,total,ac:up}); }
// i = המקום ביד, כשיש שני עותקים ונבחר אחד מהם. burn = הקלף יוצא מהמשחק ולא חוזר לחפיסה
const take=(h,id,i)=>h.splice(h[i]===id?i:h.indexOf(id),1);
function payCard(S,w,id,i){ const P=S.p[w], c=cards[id]; take(P.hand,id,i); if(!c.burn) P.disc.push(id); if(c.s) P.slots--; if(S.stat) S.stat.play(w,id); }
// by = מי ריפא, q = הקוביות והתוספות, name = במה. lim = למה נכנס פחות ממה שיצא: half (תקרה של חצי HP) או full
function heal(S,w,n,by=w,q,name,op={}){ const P=S.p[w], v=Math.min(n,healRoom(P,op)); P.hp+=v; if(S.stat&&S.stat.heal) S.stat.heal(w,v); emit(S,{t:'heal',w,n:v,hp:P.hp,by,name,all:n,...(q?{parts:q}:{}),...(v<n?{lim:op.cap?'half':'full'}:{})}); }
// dec = הנזק הגדול ביותר שכבר ויתרו עליו בתור הזה. לא שואלים שוב על פחות מזה, חוץ מנזק שמוריד ל-0
// נזק. o = {src: מי, name: ממה, opp: בזמן Opportunity Attack}. מחזיר כמה נכנס בפועל
function* hurt(S,w,n,type,o){ const P=S.p[w]; if(S.over!==null||n<=0||P.hp<=0) return 0; let after=null; const edge=border(P); if(n>P.hp-edge){ if(edge){ n=P.hp-edge; if(o.parts) o.parts.push({k:'cap',n,ph:1}); } } if(o.parts) emit(S,{t:'pool',w,by:o.src,n,type,crit:!!o.crit,name:o.name,parts:o.parts});
  if((w!==S.turn||o.opp)&&(n>(S.dec[w]||0)||n>=P.hp+(P.tmp||0))){ const opts=reactions(S,w,'damage',o.src,o.atk);
    if(opts.length){ const id=yield { k:'react', w, on:'damage', n, type, opts };
      if(id){ const c=cards[id]; payCard(S,w,id); P.r=0; emit(S,{t:'react',w,id});
        if(c.react.reduce){ const r=c.react.reduce, q=pool(S), cut=r.half?n-(n>>1):Math.min(n,roll(S,r.d,1,q)+(r.lvl?P.lvl:0)); if(q) q.push(r.half?{k:'half'}:{k:'flat',n:r.lvl?P.lvl:0}); n-=cut; emit(S,{t:'cut',w,n:cut,parts:q}); }
        after=c.react.after?c:null; }
      else S.dec[w]=n; } }
  // HP זמניים (tmp) יורדים קודם. all = שום נזק לא עבר. ה-Save של Concentration הוא לפי כל הנזק
  let soak=0; if(P.tmp&&n>0){ soak=Math.min(P.tmp,n); P.tmp-=soak; n-=soak; emit(S,{t:'absorb',w,n:soak,left:P.tmp,...(n?{}:{all:1})}); }
  // Reaction שספגה את כל הנזק = blocked, בלי מספר
  // deathWard: פעם אחת, במקום 0 נשארים עם 1
  // מי שמתפצל (split): ה-HP לא יורד מתחת לחצי, ומה שעבר אותו לא נספר. לפני הבליעה (engulf) הוא נעצר אחד מעל החצי
  const sp=TEAM&&classes[P.cls].split, half=sp?P.max>>1:0, floor=sp?half+(classes[P.cls].engulf&&!P.used.engulf?1:0):0; P.hp=Math.max(floor,P.hp-n); const dw=!P.hp&&P.st.find(s=>statuses[s.id].deathWard); if(dw) P.hp=1; if(S.stat) S.stat.dmg(o.src,n,o.name); if(n||!soak) emit(S,n?{t:'dmg',w,n,type,hp:P.hp}:{t:'blocked',w,all:1}); n+=soak; if(dw){ emit(S,{t:'ward',w,id:dw.id}); rmSt(S,w,dw.id); }
  if(sp&&P.hp<=half){ divide(S,w,sp); return n; }
  if(edge&&P.hp<=edge){ yield* shift(S,w); return n; }
  if(P.hp<=0){ const q=host(S,w); endConc(S,w); if(TEAM) for(const z of S.zones.filter(z=>z.src===w&&zones[z.id].warn)){ S.zones=S.zones.filter(q=>q!==z); emit(S,{t:'unzone',w,id:z.id}); } // מי שסימן מהלך ונפל: הסימון נעלם
    if(TEAM){ P.tmp=0; for(const s of P.st.slice()) rmSt(S,w,s.id); } if(q>=0) letGo(S,w,q); if(TEAM&&classes[P.cls].last||S.p.every(Q=>Q.side!==P.side||Q.hp<=0)&&!(P.side&&coming(S,P.side))){ S.over=1-P.side; emit(S,{t:'over',w:S.over}); } else emit(S,{t:'down',w}); return n; }
  if(P.conc&&n>0){ if(!save(S,w,'con',Math.max(10,n>>1),1).ok) { emit(S,{t:'lost',w,id:P.conc.id}); endConc(S,w); } }
  if(after) yield* runOps(S,w,o.src,after,after.react.after,{});
  return n; }
// ---------- שלבים (phases במקצוע = חלקים מה-HP המלא, ph = השלב עכשיו, מ-1) ----------
// הנזק נעצר בגבול של השלב, ומכה אחת לא מדלגת עליו. border = הגבול הבא, או 0 בשלב האחרון
const border=P=>P.ph&&classes[P.cls].phases[P.ph-1]?Math.round(P.max*classes[P.cls].phases[P.ph-1]):0;
// why = 'winch' כשהכננות הורידו אותו. נפילה: הסימון שלו מתבטל, מי שעומד במשבצות שלו נדחף בלי נזק, ואם אלה הכננות הוא סופג את fallDmg
function* shift(S,w,why){ const P=S.p[w], K=classes[P.cls], was=air(P); P.ph++; if(S.stat&&S.stat.phase) S.stat.phase(P.ph,why); emit(S,{t:'phase',w,ph:P.ph,hp:P.hp,...(why?{why}:{})}); if(!was) return;
  for(const z of S.zones.filter(z=>z.src===w&&zones[z.id].warn)){ S.zones=S.zones.filter(q=>q!==z); emit(S,{t:'unzone',w,id:z.id}); } for(const s of P.st.slice()) if(statuses[s.id].until==='fall') rmSt(S,w,s.id);
  for(let i=0;i<S.p.length;i++){ const Q=S.p[i]; if(i!==w&&holds(Q)&&on(P,Q.pos)){ const to=roomBy(S,Q.pos); if(to!==undefined) yield* arrive(S,i,to,'push'); } }
  if(why==='winch') yield* hurt(S,w,K.fallDmg,'bludgeoning',{src:S.turn,name:granted.winch.name}); }
// ---------- בליעה ופיצול (rules לפי המקצוע: engulf ו-split) ----------
// משבצת פנויה ליד p למי שמשתחרר: צמודה אם אפשר, רצוי למטה
const roomBy=(S,p)=>[...Array(N).keys()].filter(q=>q!==p&&free(S,q)).sort((a,b)=>gap(p,a)-gap(p,b)||Y(b)-Y(a))[0];
function letGo(S,w,h){ const P=S.p[w], from=P.pos, to=roomBy(S,S.p[h].pos); if(to===undefined) return; P.pos=to; emit(S,{t:'free',w,from,to}); }
// בסוף הסבב engulf.round: הולכים עד המטרה הקרובה ובולעים אותה, תמיד. בלי Save, בלי נזק ובלי Opportunity Attack
function engulf(S,w){ const P=S.p[w], g=classes[P.cls].engulf, t=foe(S,w); if(t<0||P.used.engulf||S.round<g.round) return; P.used.engulf=1; const T=S.p[t], c=T.pos, step=(to,how)=>{ const from=P.pos; P.pos=to; emit(S,{t:'move',w,from,to,how}); };
  const ways=NB[c].filter(q=>free(S,q)).map(q=>way(S,w,P.pos,q)).filter(Boolean).sort((a,b)=>a.length-b.length); if(dist(P.pos,c)>1&&ways.length) for(const p of ways[0].slice(1)) step(p,'march');
  const from=P.pos; P.pos=c; emit(S,{t:'engulf',w,on:t,from,to:c}); addSt(S,t,g.st,w); }
// מתפצל ל-2 כשה-HP מגיע לחצי: הוא עצמו הופך לאחת הקטנות, והשנייה היא הדמות ששמורה לזה ב-S.p (‏wait ב-journey.js), אז סדר התורות ידוע מראש. מי שבלוע משתחרר
function divide(S,w,sp){ const P=S.p[w], c=P.pos, K=classes[sp.into], inn=S.p.flatMap((_,i)=>host(S,i)===w?[i]:[]); for(const i of inn) for(const s of S.p[i].st.slice()) if(statuses[s.id].inside) rmSt(S,i,s.id); endConc(S,w); for(const s of P.st.slice()) rmSt(S,w,s.id);
  let o=S.p.findIndex(Q=>Q.gone&&Q.pos<0&&Q.cls===sp.into); if(o<0) o=S.p.push(blank(sp.into,P.side,-1))-1; const Q=S.p[o]; for(const i of inn) S.p[i].pos=-1; P.pos=-1; const ok=p=>p>=0&&free(S,p), near=q=>at(X(c)+q[0],Y(c)+q[1]);
  // שתי הקטנות משני צדי המשבצת, והשלולית ביניהן. אין שני צדדים פנויים: אחת נשארת במקום
  const pr=[[-1,0],[0,-1],[-1,-1],[1,-1]].map(d=>[near(d),near([-d[0],-d[1]])]).find(l=>l.every(ok))||[c,roomBy(S,c)]; for(const [R,p] of [[P,pr[0]],[Q,pr[1]]]){ delete R.gone; Object.assign(R,{ cls:sp.into, pos:p, hp:K.hp, max:K.hp, lvl:1, cap:1, tmp:0, used:{} }); } S.goo=c; emit(S,{t:'split',w,o,p:c,at:pr,hp:K.hp});
  for(const i of inn){ const to=NB[c].filter(p=>free(S,p)).sort((a,b)=>Math.abs(X(a)-X(c))-Math.abs(X(b)-X(c))||Y(b)-Y(a))[0]??(free(S,c)?c:roomBy(S,c)); S.p[i].pos=to; emit(S,{t:'free',w:i,from:c,to}); } }
// ---------- תזוזה ----------
// שטח פוגע בכל דמות לכל היותר פעם אחת בכל תור
function* zoneHit(S,w,z,cast){ const P=S.p[w], d=zones[z.id]; if(P.hp<=0||S.over!==null||z.hit>>w&1||!harms(S,z,w)||!S.zones.includes(z)||cast&&d.enter) return; if(d.st&&P.st.some(s=>s.id===d.st)) return; z.hit|=1<<w; if(S.stat&&S.stat.zone) S.stat.zone(w,z.id);
  if(!cast) emit(S,{t:'zone',w,id:z.id}); const sv=(cast&&d.castSave)||d.save, dc=DCof(S.p[z.src]); let e=null; if(sv) e=save(S,w,sv,dc,0,0,{name:d.name,cov:cast?dexCover(S,z.src,w,sv):0,by:cast?softBy(S,z.src,spot(S,z.src,P.pos),spot(S,w,S.p[z.src].pos)):-1});
  if(d.d){ const q=pool(S); let n=roll(S,d.d,1,q); if(cast&&cast.evo){ n+=cast.evo; if(q) q.push({k:'stat',stat:'int',n:cast.evo}); } const all=n; if(e) e.dmg=n=halved(P,e,n,1); cutTo(q,all,n,e&&e.ev);
    // cap: כמה נזק השטח עושה בסך הכול. מה שנשאר, ואז הוא נעלם
    if(d.cap&&n>d.cap-(z.dealt||0)){ n=d.cap-(z.dealt||0); if(e) e.dmg=n; if(q) q.push({k:'cap',n}); }
    const got=yield* hurt(S,w,n,d.type,{src:z.src,name:d.name,parts:q}); if(d.cap&&got&&S.over===null){ z.dealt=(z.dealt||0)+got; if(z.dealt>=d.cap) dropTrap(S,q=>q===z,1); else if(S.zones.includes(z)) emit(S,{t:'zoneleft',w:z.src,id:z.id,dealt:z.dealt}); } }
  else if(d.st){ e.fx=[d.st]; if(!e.ok) addSt(S,w,d.st,z.src,dc,z.id); } }
// דמות מגיעה למשבצת. how: walk, dash, push, pull, tele, leap
function* arrive(S,w,p,how){ const P=S.p[w], from=P.pos; P.pos=p; if(TEAM) S.p.forEach((Q,i)=>{ if(host(S,i)===w) Q.pos=p; }); emit(S,{t:'move',w,from,to:p,how});
  yield* enter(S,w,p,from); }
// יוצאים מהשטחים של from ונכנסים לאלה של p
function* enter(S,w,p,from){ const P=S.p[w];
  for(const s of P.st.slice()) if(s.zone&&!S.zones.some(z=>z.id===s.zone&&z.src===s.src&&z.cells>>p&1)) rmSt(S,w,s.id);
  for(const z of S.zones.slice()) if((z.cells>>p&1)&&!(z.cells>>from&1)) yield* zoneHit(S,w,z); }
// Opportunity Attack: w עומד לצאת מהמשבצות שליד q
function* provoke(S,w,q){ const Q=S.p[q]; if(!Q.r||Q.hp<=0||has(Q,'noReact')) return; const o=oppOf(Q);
  // שואלים רק כשיש קלף Reaction שאולי עדיף לשמור. askOpp = מי נשאל פעם אחת גם בלעדיו (קרב 2 במסע)
  const ask=S.askOpp===q; if(ask) S.askOpp=-1;
  if(ask||reactions(S,q).length){ const y=yield { k:'opp', w:q, on:'opp', by:w, name:o.def.name, opts:[] }; if(!y) return; }
  Q.r=0; emit(S,{t:'opp',w:q,by:w,name:o.def.name}); if(S.stat&&S.stat.opp) S.stat.opp(q); yield* attack(S,q,w,o.def,o.op,{i:0,of:1,opp:1},scaled(Q,o.def,o.op)); }
// בצוות: מי שנעצר באמצע הדרך על משבצת תפוסה (נפל, או לכוד בשטח) חוזר למשבצת הפנויה האחרונה בדרך
function* walk(S,w,path,how){ const P=S.p[w], from=P.pos; if(fixed(P)) return; yield* stride(S,w,path,how); if(!TEAM) return; const busy=p=>S.p.some((Q,i)=>i!==w&&Q.pos===p&&holds(Q)); if(!busy(P.pos)) return;
  const l=[from,...path], was=P.pos; let i=l.indexOf(was); while(i>0&&busy(l[i])) i--; P.pos=l[Math.max(0,i)]; emit(S,{t:'move',w,from:was,to:P.pos,how:'back'}); if(S.over===null) yield* enter(S,w,P.pos,was); }
function* stride(S,w,path,how){ const P=S.p[w], drag=(how==='push'||how==='pull')&&has(P,'noMove'); for(const p of path){ if(S.over!==null||P.hp<=0||has(P,'noMove')&&!drag) return;
    if((how==='walk'||how==='dash')&&!has(P,'safe')) for(const q of foesOf(S,w)) if(!fixed(S.p[q])&&dist(P.pos,S.p[q].pos)===1&&dist(p,S.p[q].pos)>1&&flank(S,w,q)<0){ yield* provoke(S,w,q); if(S.over!==null||P.hp<=0) return; }
    if(how==='walk') P.mu++; yield* arrive(S,w,p,how); } }
// דחיפה ומשיכה בקו ישר. עמוד, קיר או דמות עוצרים
function shovePath(S,w,t,n,pull){ if(fixed(S.p[t])) return []; const a=spot(S,w,S.p[t].pos), o=[]; let p=S.p[t].pos; const vx=X(p)-X(a), vy=Y(p)-Y(a), m=Math.max(Math.abs(vx),Math.abs(vy))||1, dx=Math.round(vx/m), dy=Math.round(vy/m);
  for(let i=0;i<n;i++){ let q=-1; if(pull){ if(dist(p,a)<=1) break; let b=1e9; for(const c of NB[p]) if(free(S,c)&&dist(c,a)<dist(p,a)){ const v=(X(c)-X(a))**2+(Y(c)-Y(a))**2; if(v<b){ b=v; q=c; } } } else { q=at(X(p)+dx,Y(p)+dy); if(!free(S,q)) q=-1; } if(q<0) break; o.push(q); p=q; } return o; }
// דחיפה של מי שהוא חלק מהזירה: אף פעם לא אל תוך הסימון שלו. אין לאן: המשבצת הפנויה הקרובה, בלי סימון אם יש כזאת
function* thrown(S,w,t,n){ const T=S.p[t], hot=S.zones.reduce((m,z)=>zones[z.id].warn?m|z.cells:m,0), path=shovePath(S,w,t,n); while(path.length&&hot>>path.at(-1)&1&&!(hot>>T.pos&1)) path.pop(); if(path.length){ yield* walk(S,t,path,'push'); return; }
  const L=[...Array(N).keys()].filter(q=>q!==T.pos&&free(S,q)).sort((a,b)=>(hot>>a&1)-(hot>>b&1)||gap(T.pos,a)-gap(T.pos,b)||dist(b,spot(S,w,b))-dist(a,spot(S,w,a))); if(L.length) yield* arrive(S,t,L[0],'push'); }
// ---------- Sneak Attack ----------
// פעם בתור שלי: עם Advantage תמיד, בלי Advantage רק ב-Melee כשצמודים, עם Disadvantage אף פעם. m = 1, 0, 1-
// מחזיר null אם אפשר, אחרת סיבה: none אין יכולת, used, dis, adv צריך Advantage
function noSneak(S,w,t,op,m){ const A=S.p[w]; if(!sum(A,'sneak')||op.by!=='weapon'||op.summon||op.type==='none'||w!==S.turn) return 'none'; if(A.tused.sneak) return 'used'; if(m<0) return 'dis'; return m>0||op.kind==='melee'&&close(S,w,t)||pal(S,w,t)?null:'adv'; }
// בצוות, לפי 5e: חבר שעומד צמוד למטרה מספיק ל-Sneak Attack, גם מרחוק
const pal=(S,w,t)=>TEAM&&matesOf(S,w).some(i=>bodyOf(S.p[t])?close(S,i,t):dist(S.p[i].pos,S.p[t].pos)<=1);
// למה Sneak Attack יחול על t: near צמוד, pal חבר צמוד, adv ‏Advantage. null = לא יחול. לתצוגה בלבד
const sneakWhy=(S,w,t,op)=>{ const m=edge(S,w,t,op); return noSneak(S,w,t,op,m)?null:op.kind==='melee'&&close(S,w,t)?'near':pal(S,w,t)?'pal':'adv'; };
// מאיפה בא מפתח אצל דמות: מצבים ויכולות. on: me = התוקף, foe = המטרה. bad = מצב רע, לטקסט
function whence(P,k,on){ const o=[]; if(features(P.cls,P.lvl)[k]) for(const f of classes[P.cls].features) if(f.lvl<=P.lvl&&f.mod&&f.mod[k]) o.push({name:f.name,on}); for(const s of P.st){ const d=statuses[s.id]; if(d[k]) o.push({name:d.name,on,...(d.bad?{bad:1}:{})}); } return o; }
// Prone (closeFoeAdv, farFoeDis): קובע המרחק ולא סוג ההתקפה. משהו ששלחת (summon) ומכה ב-Melee עומד ליד המטרה. גם ai.js קורא מכאן
const closeBy=(op,d)=>op.summon?op.kind==='melee':d<=1;
// כל הסיבות ל-Advantage ול-Disadvantage של התקפה. המקום היחיד שבו הכלל כתוב: edge והתצוגה קוראים מכאן
function edgeWhy(S,w,t,op,opp){ const A=S.p[w], T=S.p[t], melee=op.kind==='melee', adv=[], dis=[];
  if(!melee&&!op.summon&&near(S,w)) dis.push({k:'close'});
  if(!op.summon){ adv.push(...whence(A,'adv','me')); dis.push(...whence(A,'dis','me')); }
  if(opp) dis.push(...whence(A,'oppDis','me'));
  adv.push(...whence(T,'foeAdv','foe')); dis.push(...whence(T,'foeDis','foe'));
  if(closeBy(op,air(T)?9:between(S,w,t))) adv.push(...whence(T,'closeFoeAdv','foe')); else dis.push(...whence(T,'farFoeDis','foe'));
  if(op.by==='spell') dis.push(...whence(T,'spellFoeDis','foe'));
  if(op.advMetal&&classes[T.cls].metal) adv.push({k:'metal'});
  const h=!op.summon&&helped(S,w,t); if(h) adv.push({name:statuses[h.id].name,on:'foe'});
  // Pack Tactics (מפתח pack ביכולת): חבר שעומד צמוד למטרה
  if(!op.summon&&packed(S,w,t)) adv.push(...whence(A,'pack','me'));
  return { adv, dis }; }
const packed=(S,w,t)=>!!features(S.p[w].cls,S.p[w].lvl).pack&&S.p.some((Q,i)=>i!==w&&Q.side===S.p[w].side&&Q.hp>0&&close(S,i,t));
// אותו דבר ל-Save
function saveWhy(S,w,stat){ const P=S.p[w], adv=whence(P,'saveAdv','me'), dis=[]; if(stat==='dex'){ adv.push(...whence(P,'dexAdv','me')); dis.push(...whence(P,'dexDis','me')); } if(TEAM&&stat==='str') adv.push(...whence(P,'strAdv','me')); return { adv, dis }; }
// אחרי שהם מבטלים זה את זה: 1, 0, 1-
const net=y=>!!y.adv.length===!!y.dis.length?0:y.adv.length?1:-1;
const edge=(S,w,t,op,opp)=>net(edgeWhy(S,w,t,op,opp));
// כמה להיזהר מ-Opportunity Attack של i על w. ב-Disadvantage הנזק הצפוי קטן ביחס של סיכוי הפגיעה (p² במקום p)
function oaCost(S,i,w){ const F=S.p[i], P=S.p[w], c=7+P.lvl; if(!has(F,'oppDis')) return c; const op=oppOf(F).op; return c*Math.max(.05,Math.min(.95,(21+atkBonus(F,op.by,op.stat)+(op.hit||0)-AC(P))/20)); }
// השדה ed באירוע, רק כשיש סיבה. לתצוגה בלבד
const told=y=>y.adv.length||y.dis.length?{ed:y}:{};
// מצב שמחזיק רק להתקפה הבאה
const spend=(S,w,t)=>{ for(const s of S.p[w].st.slice()) if(statuses[s.id].nextAtk) rmSt(S,w,s.id); const h=t!==undefined&&helped(S,w,t); if(h) rmSt(S,t,h.id); };
// ---------- מספרים של גלגול. המקום היחיד: גם ההתקפה, גם odds וגם התצוגה קוראים מכאן ----------
const hitBonus=(A,op)=>atkBonus(A,op.by,op.stat)+(op.hit||0);
// מאיזה מספר בקובייה זה Critical Hit
const critOn=(A,op)=>20-(op.by==='spell'?0:sum(A,'crit'));
// כמה צריך בקובייה כדי לפגוע. 1 תמיד מחטיא, Critical Hit תמיד פוגע. ב-Save אין כלל כזה, שם זה dc-b
const hitNeed=(b,ac,cr)=>Math.min(cr,Math.max(2,ac-b));
// Mirror Image: מאיזה מספר ההתקפה הולכת להעתק
const imgNeed=left=>left>=3?6:left===2?8:11;
// כמה קוביות d8 פגיעת הנשק הזאת מוסיפה עכשיו (Blessed Strikes), פעם בתור שלי
const holyDice=(S,w,op)=>op.by==='weapon'&&!op.summon&&op.type!=='none'&&w===S.turn&&!S.p[w].tused.holy?sum(S.p[w],'holy'):0;
// Bless: קובייה שמצטרפת לכל התקפה ו-Save (לא ל-Check). bless מחזיר את הקובייה של המצב, blessed מגלגל אותה
const bless=P=>{ if(TEAM) for(const s of P.st) if(statuses[s.id].bless) return statuses[s.id].bless; return null; }, blessed=(S,P)=>{ const d=bless(P); return d?roll(S,d):0; };
// ממוצע של f על כל התוצאות של הקובייה
const over=(d,f)=>{ if(!d) return f(0); let s=0; for(let k=1;k<=d[1];k++) s+=f(k); return s/d[1]; };
// Help: יריב שהסיחו את דעתו (palAdv). ההתקפה הבאה עליו של מי שבצד של המסיח, חוץ ממנו, ב-Advantage
const helped=(S,w,t)=>TEAM?S.p[t].st.find(s=>statuses[s.id].palAdv&&s.src!==w&&S.p[s.src].side===S.p[w].side):undefined;
// הסיכוי שהקובייה תראה need ומעלה. m = 1 Advantage, 1- Disadvantage: שתי קוביות
const chance=(need,m)=>{ const p=Math.max(0,Math.min(1,(21-need)/20)); return m>0?1-(1-p)**2:m<0?p*p:p; };
// ---------- התקפה אחת ----------
// Protection: חבר שצמוד למטרה יכול לתת להתקפה Disadvantage, לפני שהקובייה מתגלגלת. לא שואלים כשכבר יש Disadvantage. y = הסיבות, ומתעדכן
function* guard(S,w,t,c,y,sc){ if(y.dis.length) return; for(const i of matesOf(S,t)) if(dist(S.p[i].pos,S.p[t].pos)===1){ const opts=reactions(S,i,'guard',w); if(!opts.length) continue; const id=yield { k:'react', w:i, on:'guard', by:w, t, name:c&&c.name, opts, est:avg(sc.d||[0,0])+sc.plus };
  if(id){ payCard(S,i,id); S.p[i].r=0; emit(S,{t:'react',w:i,id,on:t}); y.dis.push({name:cards[id].name,on:'foe'}); return; } } }
function* attack(S,w,t,c,op,V,sc){ const A=S.p[w], T=S.p[t], was=T.cls, melee=op.kind==='melee', spell=op.by==='spell'; V.i=(V.i||0)+1;
  const im=T.st.find(s=>statuses[s.id].images);
  if(im&&!op.summon){ const r=die(S,20); if(r>=imgNeed(im.left)){ const x=d20(S,0,0), hit=x.r+hitBonus(A,op)+(op.summon?0:blessed(S,A))>=10+mod(T,'dex'); emit(S,{t:'image',w:t,hit,left:im.left-(hit?1:0),i:V.i,of:V.of}); if(hit&&--im.left<=0) rmSt(S,t,im.id); spend(S,w,t); return; } }
  const from=spot(S,w,T.pos), at=spot(S,t,A.pos), cov=!op.summon&&!op.dive&&soft(S,w,from,at)?DC.rules.cover:0; // dive = בא מלמעלה, בלי מחסה
  const y=edgeWhy(S,w,t,op,V.opp); if(TEAM&&!op.summon) yield* guard(S,w,t,c,y,sc);
  const eg=net(y), x=d20(S,eg>0,eg<0), sneak=!noSneak(S,w,t,op,x.m), bl=op.summon?0:blessed(S,A); if(!op.summon) spend(S,w,t); const b=hitBonus(A,op)+bl, cr=critOn(A,op), crit=x.r>=cr, fumble=x.r===1; let ac=AC(T)+cov, hit=!fumble&&(crit||x.r+b>=ac);
  // saved: בלי המחסה זו הייתה פגיעה
  const saved=!hit&&!fumble&&cov>0&&x.r+b>=ac-cov, by=cov?softBy(S,w,from,at):-1; if(saved&&S.stat&&S.stat.cover) S.stat.cover(t,'ac');
  emit(S,{t:'roll',w,on:t,...x,b,ac,need:hitNeed(b,ac,cr),hit,crit:crit&&hit,fumble,name:c&&c.name,big:!(c&&c.basic),i:V.i,of:V.of,cov,by,saved,...(bl?{bl}:{}),...told(y)});
  if(hit&&S.ev&&(w===S.turn||V.opp)) noReact(S,t,crit,x.r+b,ac);
  if(hit&&!crit&&(w===S.turn||V.opp)){ const opts=reactions(S,t,'hit',w).filter(id=>x.r+b<ac+(statuses[cards[id].react.st].ac||0));
    if(opts.length){ const id=yield { k:'react', w:t, on:'hit', total:x.r+b, ac, opts, est:avg(sc.d||[0,0])+sc.plus };
      if(id){ payCard(S,t,id); T.r=0; emit(S,{t:'react',w:t,id}); addSt(S,t,cards[id].react.st,t); ac=AC(T)+cov; hit=x.r+b>=ac; if(!hit) emit(S,{t:'blocked',w:t}); } } }
  if(!hit){ emit(S,{t:'miss',w:t,fumble,saved}); return; }
  if(sc.d){ const q=pool(S); let n=critRoll(S,sc.d,crit,q)+sc.plus; bonus(q,A,op,sc.plus); if(crit&&op.critDice) n+=roll(S,op.critDice,1,q,'crit'); if(n<1){ if(q) q.push({k:'min',n:1-n}); n=1; }
    if(!spell&&op.type!=='none') for(const s of A.st){ const wd=statuses[s.id].wdice; if(wd) n+=critRoll(S,wd,crit,q,'st',s.id); }
    // holy = כמה קוביות d8 נוספות בפגיעת נשק, פעם בתור שלי
    const hd=holyDice(S,w,op); if(hd){ A.tused.holy=1; n+=critRoll(S,[hd,8],crit,q,'holy'); }
    if(sneak){ const v=roll(S,[sum(A,'sneak'),6],crit?2:1,q,'sneak'); A.tused.sneak=1; n+=v; if(S.stat&&S.stat.sneak) S.stat.sneak(w,melee,v); emit(S,{t:'sneak',w,on:t,n:v,d:sum(A,'sneak')}); }
    if(!V.evo&&c&&c.school==='evo'&&has(A,'evo')){ V.evo=1; n+=mod(A,'int'); if(q) q.push({k:'stat',stat:'int',n:mod(A,'int')}); }
    const got=yield* hurt(S,t,n,op.type,{src:w,name:c&&c.name,opp:V.opp,atk:1,parts:q,crit}); if(S.over!==null||T.cls!==was) return; // התפצל מהמכה הזאת: שאר האפקטים לא חלים על הקטנה
    if(op.drain&&got) heal(S,w,got>>1,w,undefined,c&&c.name); }
  if(op.on&&T.hp>0) yield* runOps(S,w,t,c,op.on,V); if(S.over!==null) return;
  if(melee&&!op.summon&&sc.d&&close(S,w,t)) for(const s of T.st.slice()){ const th=statuses[s.id].thorns; if(th){ const q=pool(S); yield* hurt(S,w,roll(S,th.d,1,q),th.type,{src:t,name:statuses[s.id].name,parts:q}); if(S.over!==null) return; } } }
const dropTrap=(S,f,spent)=>{ for(const z of S.zones.slice()) if(z.left!==undefined&&f(z)){ S.zones=S.zones.filter(q=>q!==z); emit(S,{t:'unzone',w:z.src,id:z.id,...(spent?{spent}:{})}); S.p.forEach((P,i)=>{ for(const s of P.st.slice()) if(s.zone===z.id&&s.src===z.src) rmSt(S,i,s.id); }); } };
// סבב DC.rules.clear: העמודים יורדים מהלוח, כדי שאי אפשר יהיה לחכות מאחוריהם בלי סוף. שטחים ולחשים נשארים
function clearBoard(S){ if(!S.wall) return; const pillars=S.pillars, fill=new Map(); for(const p of pillars) for(const f of unwall(S,p)) fill.set(f.w+f.id,f); emit(S,{t:'collapse',w:S.turn,pillars,fill:[...fill.values()]}); }
const fxOf=ops=>(ops||[]).filter(o=>o.op==='st'||o.op==='conc').map(o=>o.id);
// ---------- הפעלת אפקטים. w = מי, t = על מי, V.to = המשבצת שנבחרה ----------
function* runOps(S,w,t,c,ops,V){ const A=S.p[w], T=S.p[t];
  const evo=q=>{ if(V.evo||!c||c.school!=='evo'||!has(A,'evo')) return 0; V.evo=1; if(q) q.push({k:'stat',stat:'int',n:mod(A,'int')}); return mod(A,'int'); };
  for(const op of ops){ if(S.over!==null||A.hp<=0) return; const who=op.who==='self'?w:t;
    switch(op.op){
      case 'strike': { const o=strikeOp(A), sc=scaled(A,null,o); if(!V.of) V.of=has(A,'oneAttack')?1:op.count||1; for(let i=0;i<(op.count||1)&&T.hp>0&&S.over===null&&(i<1||!has(A,'oneAttack'));i++){ if(!canHit(S,w,t)) break; yield* attack(S,w,t,c&&c.basic?c:{name:classes[A.cls].weapon.name,basic:1},o,V,sc); } break; }
      case 'swing': { const o=swingOp(A); V.of||=1; yield* attack(S,w,t,c,o,V,scaled(A,null,o)); break; }
      case 'atk': { const sc=scaled(A,c,op); if(!V.of) V.of=has(A,'oneAttack')&&!op.summon?1:sc.count; for(let i=0;i<sc.count&&S.over===null&&T.hp>0&&(i<1||op.summon||!has(A,'oneAttack'));i++) yield* attack(S,w,t,c,op,V,sc); break; }
      case 'auto': { const sc=scaled(A,c,op); const q=pool(S); let n=roll(S,sc.d,sc.count,q)+sc.plus*sc.count; bonus(q,A,op,sc.plus,sc.count); n+=evo(q); emit(S,{t:'auto',w,on:t,count:sc.count,name:c.name}); yield* hurt(S,t,n,op.type,{src:w,name:c.name,parts:q}); break; }
      case 'save': { const cv=op.summon?0:dexCover(S,w,t,op.stat), e=save(S,t,op.stat,op.dc||DCof(A),0,0,{name:c&&c.name,cov:cv,by:cv?softBy(S,w,spot(S,w,T.pos),spot(S,t,A.pos)):-1}), ok=e.ok; e.fx=fxOf(op.fail); if(op.d){ const sc=scaled(A,c,op), had=V.once&&V.once.get(op), q=had?had.q&&had.q.slice():pool(S); let n=had?had.n:roll(S,sc.d,1,q)+(op.d2?roll(S,op.d2,1,q):0)+sc.plus; if(!had){ bonus(q,A,op,sc.plus); n+=evo(q); if(V.once) V.once.set(op,{ n, q:q&&q.slice() }); } const all=n;
          n=halved(T,e,n,op.half); e.dmg=n; cutTo(q,all,n,e.ev); if(n) yield* hurt(S,t,n,op.type,{src:w,name:c.name,parts:q}); }
        if(!ok&&op.fail&&S.over===null&&T.hp>0) yield* runOps(S,w,t,c,op.fail,V); break; }
      case 'st': addSt(S,who,op.id,w,op.dc); break;
      case 'conc': endConc(S,w); if(TEAM&&S.p[who].hp<=0) break; addSt(S,who,op.id,w); A.conc={id:op.id,on:who}; emit(S,{t:'conc',w,id:op.id}); break;
      // שטח בלי ריכוז: נשאר turns תורות, ורק אחד מכל סוג. פוגע מיד במי שעומד שם, חוץ משטח עם enter (zoneHit)
      case 'trap': { dropTrap(S,z=>z.id===op.id&&z.src===w); const z={ id:op.id, src:w, cells:area(S,zones[op.id].shape,V.to), full:full(zones[op.id].shape,V.to), hit:0, left:zones[op.id].turns }; S.zones.push(z); emit(S,{t:'newzone',w,id:op.id,cells:z.cells}); for(let i=0;i<S.p.length;i++) if(under(S.p[i],z.cells)) yield* zoneHit(S,i,z,{}); break; }
      // היריב זורק קלף אקראי מהיד
      case 'discard': { if(!T.hand.length) break; const i=Math.floor(rnd(S)*T.hand.length), id=T.hand.splice(i,1)[0]; T.disc.push(id); emit(S,{t:'discard',w:t,id,i}); break; }
      // תזוזה חינם של עד n משבצות, בלי Opportunity Attack. שואל לאן, וכל תשובה אחרת = נשארים. מי שלא יכול לזוז לא נשאל
      case 'slip': { const o=has(A,'noMove')?[]:roam(S,w,op.n,[]); if(!o.length) break; const to=yield { k:'step', w, t, n:op.n, opts:o }, m=o.find(m=>m.to===to); if(!m) break; A.tused.moved=1; if(S.stat&&S.stat.move) S.stat.move(w,A.pos,to,'slip'); yield* walk(S,w,pathOf(m),'slip'); break; }
      // העמוד V.to נופל על V.cells ויוצא מהלוח
      case 'topple': { const fill=unwall(S,V.to); emit(S,{t:'topple',w,p:V.to,cells:V.cells,fill}); for(const i of TEAM?inside(S,w,V.cells):foesOf(S,w)) if(under(S.p[i],V.cells)) yield* runOps(S,w,i,c,op.on,V); break; }
      case 'zone': { endConc(S,w); const z={ id:op.id, src:w, cells:area(S,zones[op.id].shape,V.to), full:full(zones[op.id].shape,V.to), hit:0 }; S.zones.push(z); A.conc={id:op.id,zone:1,on:w}; emit(S,{t:'conc',w,id:op.id}); emit(S,{t:'newzone',w,id:op.id,cells:z.cells}); const b=evo(); for(let i=0;i<S.p.length;i++) if(S.p[i].hp>0&&under(S.p[i],z.cells)) yield* zoneHit(S,i,z,{evo:b}); break; }
      case 'clear': for(const id of op.ids) rmSt(S,w,id); break;
      // thrown = דחיפה של הזירה עצמה, ring = כל מי שצמוד אליה
      case 'thrown': for(const i of op.ring?foesOf(S,w).filter(i=>close(S,w,i)):[t]) if(S.p[i].hp>0) yield* thrown(S,w,i,op.n); break;
      case 'winch': { S.pulled=[...S.pulled,V.to]; const left=winches(S).length; emit(S,{t:'winch',w,p:V.to,left}); if(!left) yield* shift(S,foesOf(S,w).find(i=>air(S.p[i])),'winch'); break; }
      case 'push': case 'pull': yield* walk(S,t,shovePath(S,w,t,op.n,op.op==='pull'),op.op); break;
      case 'tele': case 'leap': if(c.shade) A.tused.moved=1; yield* arrive(S,w,V.to,op.how||op.op); break;
      case 'dash': yield* walk(S,w,V.path,'dash'); break;
      // מהלך מסומן: mark מסמן משבצות (op.cells מחזיר אותן), ו-fall מוריד את הסימון ומפעיל op.on על מי שעומד בהן
      case 'mark': { const m=op.cells(S,w,DC.engine)&~S.wall; S.zones=S.zones.filter(z=>!(z.id===op.id&&z.src===w)); S.zones.push({ id:op.id, src:w, cells:m, hit:0 }); emit(S,{t:'newzone',w,id:op.id,cells:m}); break; }
      case 'fall': { const z=S.zones.find(z=>z.id===op.id&&z.src===w); if(!z) break; S.zones=S.zones.filter(q=>q!==z); emit(S,{t:'fall',w,id:op.id,cells:z.cells}); const once=op.all?{once:new Map()}:null; /* all = כל מי שנשאר בסימון, גם מהצד שלי, עם אותה הטלת נזק */ for(const i of once?inside(S,w,z.cells).filter(i=>i!==w):foesOf(S,w)) if(under(S.p[i],z.cells)){ yield* runOps(S,w,i,c,op.on,once||{}); if(S.over!==null||once&&A.hp<=0) return; }
        if(op.melt&&op.melt===A.ph&&S.pillars.length){ const far=p=>Math.min(9,...cellsOf(z.cells).map(c=>dist(p,c))), p=S.pillars.slice().sort((a,b)=>far(a)-far(b)||b-a)[0], fill=unwall(S,p); emit(S,{t:'melt',w,p,fill}); } break; } // melt = בשלב הזה כל מכה כזאת ממיסה את העמוד הקרוב לאש
      // חבר שנפל קם עם חלק מה-HP המלא (rules.raise). הרמות שהפסיד כששכב חוזרות, כדי שלא יישאר מאחור עד הסוף
      case 'raise': { T.raised=1; const due=S.round-(t>w?1:0); while(T.lvl<Math.min(due,T.cap||MAXLVL)) levelUp(T); if(due>0) T.started=1; T.hp=Math.max(1,Math.floor(T.max*DC.rules.raise)); emit(S,{t:'raise',w:t,by:w,hp:T.hp,max:T.max,lvl:T.lvl,slots:T.slots}); break; }
      // בצוות: who:'target' = על מי שנבחר, all = כל מי שלידי שיש לו מקום
      case 'heal': for(const i of TEAM&&op.all?cured(S,w,op):[TEAM&&op.who==='target'?t:w]){ const q=pool(S), n=roll(S,op.d,1,q)+healPlus(A,c,op); if(q) q.push(...healParts(A,c,op)); heal(S,i,n,w,q,c&&c.name,op); } break;
      case 'gain': if(op.a) A.a+=op.a; if(op.b) A.b+=op.b; if(op.sneak) delete A.tused.sneak; if(op.slots) A.slots=Math.min(slotMax(A),A.slots+op.slots); emit(S,{t:'gain',w,a:op.a,slots:op.slots,...(op.b?{b:op.b}:{}),...(op.sneak?{sneak:1}:{})}); break;
    } } }
// ---------- פעולה של שחקן: {k:'m',to} | {k:'c'|'x', id, t?, to?} ----------
function* act(S,ac){ const w=S.turn, P=S.p[w];
  if(ac.k==='m'){ const m=moves(S,w).find(m=>m.to===ac.to); if(!m) throw Error('move '+ac.to); if(S.stat&&S.stat.move) S.stat.move(w,P.pos,m.to); yield* walk(S,w,pathOf(m),'walk'); return; }
  const def=defOf(P,ac), V={ i:0, of:0 }; let t=ac.t===undefined?foe(S,w):ac.t;
  if(TEAM&&def.range&&!def.pick){ const L=targetsOf(S,w,def).filter(i=>!aim(S,w,def,i)); if(ac.t===undefined&&!L.includes(t)) t=L.includes(w)?w:L[0]; if(!L.includes(t)) throw Error('target '+ac.id+' '+ac.t); }
  if(def.pick){ const s=spots(S,w,def).find(s=>s.to===ac.to); if(!s) throw Error('spot '+ac.id+' '+ac.to); V.to=s.to; V.path=s.path; V.cells=s.cells; if(s.t!==undefined&&ac.t===undefined) t=s.t; if(def.pick!=='zone'&&def.pick!=='pillar'&&def.pick!=='blast'&&def.pick!=='winch'&&S.stat&&S.stat.move) S.stat.move(w,P.pos,s.to,def.pick); }
  // didA, didB: כבר נוצל בתור הזה, גם אם קיבלו עוד אחד (Action Surge). בשביל aOrB
  for(const c of def.cost){ P[c]--; if(c==='a') P.tused.didA=1; if(c==='b') P.tused.didB=1; }
  if(def.once) P.used[def.id]=(P.used[def.id]||0)+1; if(def.perTurn) P.tused[def.id]=1;
  if(roots(def)) P.root=1;
  if(ac.k==='c'){ payCard(S,w,ac.id,ac.i); emit(S,{t:'play',w,id:ac.id,i:ac.i}); } else { if(S.stat) S.stat.use(w,ac.id); emit(S,{t:'use',w,id:ac.id}); }
  // הטלה של לחש ריכוז מסיימת את הקודם מיד, גם אם ה-Save הצליח
  if(def.conc) endConc(S,w);
  // שטח מיידי: אותה הטלת נזק לכולם (V.once), ו-Save לכל אחד בנפרד
  if(def.pick==='blast'){ const hit=inside(S,w,V.cells); emit(S,{t:'blast',w,id:ac.id,to:V.to,cells:V.cells,hit}); V.once=new Map(); for(const i of hit) if(S.p[i].hp>0){ yield* runOps(S,w,i,def,def.ops,V); if(S.over!==null) return; } return; }
  // V.i, V.of: התקפה i מתוך of, כולל Extra Attack
  const main=countAtk(P,def); if(main) V.of=main+extraN(S,w,t,def,def.pick==='charge');
  yield* runOps(S,w,t,def,def.ops,V); if(S.over!==null) return;
  const n=extraN(S,w,t,def); if(!main) V.of=n;
  for(let i=0;i<n&&S.over===null;i++) yield* runOps(S,w,t,null,[{op:'strike'}],V); }
// ---------- סיכויים, לתצוגה בלבד ----------
// מה יקרה אם w ישתמש עכשיו ב-def, לפי המצב ברגע הזה. לא מגלגל ולא משנה את S.
// o: to = משבצת שנבחרה, t = על מי, ops = אפקטים אחרים (Reaction), opp = Opportunity Attack.
// מחזיר { atks, save, auto, on, zone }, ורק מה שקיים:
//   atks = לכל התקפה {need, p, m, b, ac, cov, ed, img}. p = הסיכוי לפגוע במטרה עצמה
//   save, on (Save אחרי פגיעה) = {w, stat, need, p, m, b, dc, cov, ed, again, half, ev, dmg}. p = הסיכוי להיכשל
//   zone = {in, now, later, enter, me}. now ו-later הם Save, {sure:1} נזק בלי Save, או null
function odds(S0,w,def,o={}){ const S=clone(S0), A=S.p[w], t=o.t??foe(S,w); if(t<0) return null; const T=S.p[t], R={ w, t };
  // ההטלה עצמה מסיימת את הריכוז הקודם, ותזוזה או עמוד שנפל משנים את הקו
  if(def.conc) endConc(S,w); if(o.to!==undefined){ if(def.pick==='pillar') S.wall&=~(1<<o.to); else if(def.pick!=='zone'&&def.pick!=='blast'&&def.pick!=='winch') A.pos=o.to; }
  const sv=(i,stat,dc,cov,x)=>{ const P=S.p[i], ed=saveWhy(S,i,stat), m=net(ed), b=saveBonus(P,stat)+cov, need=dc-b, f=1-over(bless(P),k=>chance(need-k,m)), again=has(P,'reroll')&&!P.used.reroll; return { w:i, stat, need, p:again?f*f:f, m, b, dc, cov, ed, again, half:!!x.half, dmg:!!x.dmg, ev:!!x.half&&stat==='dex'&&has(P,'evasion') }; };
  const opSave=op=>sv(t,op.stat,op.dc||DCof(A),op.summon?0:dexCover(S,w,t,op.stat),{ half:op.half, dmg:op.d });
  // Mirror Image: כמה העתקים נשארו, ובאיזה סיכוי
  const im=T.st.find(s=>statuses[s.id].images); let left=im?{[im.left]:1}:null;
  const hit=op=>{ const cov=!op.summon&&!op.dive&&soft(S,w,spot(S,w,T.pos),spot(S,t,A.pos))?DC.rules.cover:0, ed=edgeWhy(S,w,t,op,o.opp), m=net(ed), b=hitBonus(A,op), ac=AC(T)+cov, need=hitNeed(b,ac,critOn(A,op)), bd=op.summon?null:bless(A); let p=over(bd,k=>chance(hitNeed(b+k,ac,critOn(A,op)),m)); const img=!!left&&!op.summon;
    if(img){ const h=over(bd,k=>chance(10+mod(T,'dex')-b-k,0)), nx={}; let thru=0; for(const k in left){ const q=left[k], a=+k>0?chance(imgNeed(+k),0):0; thru+=q*(1-a); nx[k]=(nx[k]||0)+q*(1-a*h); if(a) nx[k-1]=(nx[k-1]||0)+q*a*h; } p*=thru; left=nx; }
    (R.atks??=[]).push({ need, p, m, b, ac, cov, ed, img, ...(bd?{bl:bd}:{}) }); if(!op.summon) spend(S,w,t); };
  const one=has(A,'oneAttack');
  const run=ops=>{ for(const op of ops){ if(op.op==='strike'||op.op==='atk'||op.op==='swing'){ const x=realOp(A,op), n=op.op!=='atk'?op.count||1:scaled(A,def,op).count; for(let i=0;i<(one&&!op.summon?1:n);i++) hit(x); const s=(op.on||[]).find(q=>q.op==='save'); if(s) R.on=opSave(s); }
    else if(op.op==='save') R.save??=opSave(op); else if(op.op==='auto') R.auto=1;
    else if(op.op==='topple'){ const s=op.on.find(q=>q.op==='save'), c=spots(S0,w,def).find(q=>q.to===o.to); if(s&&c&&under(T,c.cells)) R.save=opSave(s); }
    else if((op.op==='zone'||op.op==='trap')&&o.to!==undefined){ const d=zones[op.id], c=area(S,d.shape,o.to), dc=DCof(A), at=(i,cast)=>{ if(d.foes&&S.p[i].side===A.side) return null; if(cast&&(d.enter||!under(S.p[i],c)||d.st&&S.p[i].st.some(s=>s.id===d.st))) return null; const k=cast&&d.castSave||d.save; return k?sv(i,k,dc,cast?dexCover(S,w,i,k):0,{ half:d.d, dmg:d.d }):{ sure:1, w:i }; };
      R.zone={ in:under(T,c), now:at(t,1), later:at(t), enter:!!d.enter, me:c>>A.pos&1?at(w,1):null }; } } };
  // שטח מיידי: Save לכל מי שבפנים, גם חבר
  if(def.pick==='blast'&&o.to!==undefined){ const op=def.ops.find(q=>q.op==='save'); R.hits=inside(S,w,burst(S,A.pos,def,o.to)).map(i=>sv(i,op.stat,op.dc||DCof(A),op.summon?0:dexCover(S,w,i,op.stat),{ half:op.half, dmg:op.d })); }
  run(o.ops||def.ops||[]); if(!o.ops&&R.atks) for(let i=extraN(S,w,t,def);i>0;i--) hit(strikeOp(A));
  return R.atks||R.save||R.auto||R.zone?R:null; }
const countAtk=(P,def)=>{ let n=0; for(const o of def.ops) if(o.op==='strike') n+=o.count||1; else if(o.op==='atk') n+=scaled(P,def,o).count; return n&&has(P,'oneAttack')&&!def.ops.some(o=>o.summon)?1:n; };
// Extra Attack: כמה מכות Longsword נוספות מגיעות אחרי התקפה ב-Action
function extraN(S,w,t,def,sure){ const P=S.p[w]; if(!def.attack||!def.cost.includes('a')||has(P,'oneAttack')||(def.pick==='charge'&&!has(P,'chargeExtra'))||S.p[t].hp<=0) return 0;
  return sure||canHit(S,w,t)?sum(P,'extra'):0; }
// ---------- תור ----------
function draw(S,w,n=1){ const P=S.p[w]; for(let i=0;i<n;i++){ if(!P.deck.length){ if(!P.disc.length) return; P.deck=shuffle(S,P.disc); P.disc=[]; emit(S,{t:'reshuffle',w}); } if(P.hand.length>=(DC.rules.handMax||10)) return; const id=P.deck.pop(); P.hand.push(id); if(S.stat) S.stat.draw(w,id); emit(S,{t:'draw',w,id}); } }
// לחשים של היריבים שפוגעים בי בתחילת התור או בסופו, בלי משבצת על הלוח. r = רק מי שעד המרחק הזה
function* foeTicks(S,w,when){ for(const f of foesOf(S,w)) for(const s of S.p[f].st.slice()){ const tk=statuses[s.id].foeTick; if(!tk||tk.at!==when||S.over!==null||tk.r&&between(S,w,f)>tk.r) continue; const q=pool(S), all=roll(S,tk.d,1,q); let n=all; emit(S,{t:'tick',w,id:s.id}); const e=save(S,w,tk.save,DCof(S.p[f]),0,0,{name:statuses[s.id].name}); n=halved(S.p[w],e,n,tk.half); e.dmg=n; cutTo(q,all,n,e.ev); yield* hurt(S,w,n,tk.type,{src:f,name:statuses[s.id].name,parts:q}); } }
// עליית רמה אחת. מחזיר מה התווסף, לאירוע
function levelUp(P){ const K=classes[P.cls]; P.lvl++; let up=K.hpUp, sl=0; const nf=K.features.filter(f=>f.lvl===P.lvl); for(const f of nf){ up+=f.hp||0; sl+=f.slots||0; } P.max+=up; P.hp+=up; if(K.slots) P.slots=Math.min(slotMax(P),P.slots+sl); return { lvl:P.lvl, up, sl, hp:P.hp, max:P.max, slots:P.slots, f:nf.map(f=>f.id) }; }
// ph במקום round = נכנסים בסוף התור שבו יריב עם שלבים הגיע לשלב הזה (landed). פעם אחת, כי הכניסה יורדת מ-S.join
// מי שעוד לא נכנס לקרב (S.join). יריבים שבדרך: הקרב לא נגמר לפניהם. גיבור שבדרך לא מציל מהפסד
const coming=(S,side)=>!!S.join&&S.join.some(j=>j.units.some(u=>u.side===side));
// כניסה באמצע קרב, בתחילת הסבב שנקבע. fill = כמה מפלצות חיות יהיו על הלוח אחרי הכניסה, אז נכנסות רק מי שחסרות. מתווספים לסוף S.p, אז המספרים של כולם נשארים.
// נכנסים בהליכה מקצה הלוח, משבצת אחרי משבצת, בלי Opportunity Attack: המפלצות מקיפות את הגיבור (גם ותיקה שרחוקה ממנו), ואחריהן הגיבור החדש, משבצת אחת מאחוריו (מרחק 2) ולא צמוד לאף אויב. המפלצות משאירות לו מקום כזה.
// הגיבור האחרון שנכנס משחק ראשון, ומשם הסדר הרגיל: הוא, מי שהיה ראשון, וכל המפלצות. האירועים: gone (מי שמתה יורדת מהלוחיות), join (at = המשבצת בקצה), ו-move עם how:'march'
const landed=(S,j)=>j.ph&&S.p.some(P=>P.hp>0&&P.ph>=j.ph);
function reinforce(S,end){ const now=S.join.filter(j=>end?landed(S,j):j.round<=S.round); if(!now.length) return; S.join=S.join.filter(j=>!now.includes(j)); let round=end?0:S.round, first=now.find(j=>j.call)?.call; const t=S.p.findIndex(P=>P.side===0&&P.hp>0);
  S.p.forEach((P,w)=>{ if(P.hp<=0&&!P.gone&&classes[P.cls].monster){ P.gone=1; emit(S,{t:'gone',w}); } });
  const alive=S.p.filter(P=>P.side===1&&P.hp>0).length, units=now.flatMap(j=>{ let k=j.fill===undefined?99:j.fill-alive; return j.units.filter(u=>u.side===0||k-->0); }), add=side=>units.filter(u=>u.side===side).map(u=>{ const P=copyUnit(u); P.pos=-1; return S.p.push(P)-1; });
  const go=(w,l)=>{ const P=S.p[w]; if(P.pos<0){ P.pos=l[0]; emit(S,{t:'join',w,round,at:l[0],...(first?{call:first}:{})}); round=0; first=0; } for(const p of l.slice(1)){ const from=P.pos; P.pos=p; emit(S,{t:'move',w,from,to:p,how:'march'}); } };
  const foes=add(1), old=S.p.flatMap((P,i)=>P.side===1&&P.hp>0&&P.pos>=0&&!fixed(P)&&dist(P.pos,S.p[t].pos)>1&&!has(P,'noMove')?[i]:[]); for(const [w,l] of surround(S,t,[...foes,...old],units.find(u=>u.side===0))) go(w,l);
  for(const w of add(0)){ go(w,atDoor(S,S.p[w])||behind(S,w,t)); S.turn=S.first=w; } }
// משבצת פנויה שאף אויב לא צמוד אליה
const calmAt=(S,p)=>free(S,p)&&!S.p.some(P=>P.side===1&&P.hp>0&&P.pos>=0&&dist(P.pos,p)<=1);
// door על דמות = כניסה קבועה: מופיעה בלי ללכת במשבצת הראשונה ברשימה שפנויה ולא צמודה לאויב. אין כזאת: הפנויה הראשונה. כולן תפוסות: כמו מי שאין לו door
const atDoor=(S,P)=>{ const p=P.door&&(P.door.find(p=>calmAt(S,p))??P.door.find(p=>free(S,p))); return p===undefined?null:[p]; };
// הדרך של גיבור שנכנס: מרחק 2 מ-t ומתחתיו, אחר כך מרחק 2 מכל צד, ואחר כך הכי קרוב. תמיד לא צמוד לאויב, אם יש משבצת כזאת. היא מנותקת: הוא מתחיל בה
function behind(S,w,t){ const c=S.p[t].pos, all=[...Array(N).keys()].filter(p=>free(S,p)).sort((a,b)=>gap(c,a)-gap(c,b)), ok=all.filter(p=>calmAt(S,p)), two=ok.filter(p=>dist(p,c)===2), l=L=>{ L.at=c; return comeIn(S,w,L,H-1)||comeIn(S,w,L); };
  for(const L of [two.filter(p=>Y(p)===Y(c)+2),two,...ok.map(p=>[p])]){ const r=L.length&&l(L); if(r) return r; } return ok.length?[ok[0]]:l(all)||[all[0]]; }
// הדרך הקצרה ל-w מ-a אל b, רק במשבצות פנויות, או null
function way(S,w,a,b){ const prev=new Array(N).fill(-1); prev[a]=a; for(let cur=[a];cur.length;){ if(prev[b]>=0) break; const nx=[]; for(const p of cur) for(const q of STEP[p]) if(prev[q]<0&&free(S,q)){ prev[q]=p; nx.push(q); } cur=nx; } if(prev[b]<0) return null; const o=[b]; for(let p=b;p!==a;p=prev[p]) o.unshift(prev[p]); return o; }
// כניסה מהקצה אל אחת המשבצות goals: לפחות 2 צעדים אם אפשר, כדי שרואים הליכה, ואז הכי קצר. row = רק מהשורה הזאת. בלי row: מכל קצה חוץ מלמטה
function comeIn(S,w,goals,row){ let best=null, bv=1e9; for(let e=0;e<N;e++){ const y=Y(e); if(!free(S,e)||(row!==undefined?y!==row:y===H-1||y&&X(e)&&X(e)<W-1)) continue; for(const g of goals){ const l=way(S,w,e,g); if(!l) continue; const v=l.length+(l.length<3?20*(3-l.length):0)+dist(g,goals.at??g)*.1; if(v<bv){ bv=v; best=l; } } } return best; }
// המשבצות הפנויות סביב t עד מרחק r. אין אף אחת: כל הלוח, מהקרובה לרחוקה
function free8(S,t,r){ const c=S.p[t].pos, all=[...Array(N).keys()].filter(p=>free(S,p)).sort((a,b)=>gap(c,a)-gap(c,b)), near=all.filter(p=>dist(p,c)<=r), l=near.length?near:all.slice(0,3); l.at=c; return l; }
// מי הולך לאן: כל אחד צמוד ל-t מצד אחר, כמה שיותר רחוקים זה מזה. מחזיר [מי, הדרך שלו] לפי הסדר. כשאין מספיק משבצות צמודות: הקרובות ביותר. room = הגיבור שנכנס: להשאיר לו משבצת שאף אויב לא צמוד אליה, אחת מ-door שלו, או במרחק 2 אם אין לו door
function surround(S,t,L,room){ const c=S.p[t].pos, turn=p=>Math.atan2(Y(p)-Y(c),X(p)-X(c))/Math.PI*4, apart=(a,b)=>{ const d=Math.abs(turn(a)-turn(b)); return Math.min(d,8-d); }, held=S.p.filter(P=>P.side===1&&P.hp>0&&P.pos>=0&&!fixed(P)&&dist(P.pos,c)===1).map(P=>P.pos), start=L.map(w=>S.p[w].pos);
  let goals=free8(S,t,1).filter(p=>dist(p,c)===1); if(goals.length<L.length) goals=goals.concat([...Array(N).keys()].filter(p=>free(S,p)&&dist(p,c)>1).sort((a,b)=>gap(c,a)-gap(c,b)).slice(0,L.length-goals.length+2));
  let best=null, bv=-1e9; const at=held.slice(), out=[]; const go=i=>{ if(i===L.length){ let v=0; const l=at.filter(p=>dist(p,c)===1); let m=8; for(let a=0;a<l.length;a++) for(let b=0;b<a;b++){ const d=apart(l[a],l[b]); m=Math.min(m,d); v+=d; } v+=m*10-(at.length-l.length)*100-out.reduce((n,x)=>n+x[1].length,0)*.2; if(room&&v>bv&&!(room.door||[...Array(N).keys()].filter(p=>dist(p,c)===2)).some(p=>calmAt(S,p))) v-=1000; if(v>bv){ bv=v; best=out.map(x=>[x[0],x[1]]); } return; }
    const w=L[i], P=S.p[w]; for(const g of goals){ if(at.includes(g)) continue; const one=[g]; one.at=c; const l=start[i]<0?comeIn(S,w,one):way(S,w,start[i],g); if(!l) continue; P.pos=g; at.push(g); out.push([w,l]); go(i+1); out.pop(); at.pop(); P.pos=start[i]; } };
  go(0); if(best) return best;
  // הדרך חסומה: רק החדשות נכנסות, כל אחת הכי קרוב שאפשר
  const l=[]; for(const w of L) if(S.p[w].pos<0){ const r=free8(S,t,9).map(p=>comeIn(S,w,[p])).find(Boolean)||[free8(S,t,9)[0]]; l.push([w,r]); S.p[w].pos=r[r.length-1]; } l.forEach(([w])=>{ S.p[w].pos=-1; }); return l; }
const gap=(a,b)=>dist(a,b)*10+Math.abs(X(a)-X(b))+Math.abs(Y(a)-Y(b));
function* begin(S){ S.n++; const nr=S.n===1||S.wrap; if(nr) S.round++; S.wrap=0; if(nr&&S.join) reinforce(S); const w=S.turn, P=S.p[w];
  emit(S,{t:'turn',w,round:nr?S.round:0}); if(nr&&S.round===DC.rules.clear) clearBoard(S);
  P.a=P.b=P.m=P.r=1; P.sp=P.mu=P.root=0; P.tused={}; S.dec=[]; for(const z of S.zones){ z.hit=0; if(z.left!==undefined&&z.src===w) z.left--; } dropTrap(S,z=>z.left<=0); if(TEAM) srcTick(S,w);
  P.st=P.st.filter(s=>{ if(statuses[s.id].at==='start'){ emit(S,{t:'unst',w,id:s.id}); return false; } return true; });
  if(P.started&&P.lvl<(P.cap||MAXLVL)) emit(S,{t:'level',w,...levelUp(P)});
  P.started=1; const R=DC.rules;
  if(R.pick>1){ const o=[]; for(let i=0;i<R.pick;i++){ if(!P.deck.length&&P.disc.length){ P.deck=shuffle(S,P.disc); P.disc=[]; } if(P.deck.length) o.push(P.deck.pop()); }
    if(o.length){ const id=o.length>1?yield { k:'pick', w, opts:o }:o[0]; const j=o.indexOf(id); o.forEach((x,k)=>{ if(k!==j) P.deck.unshift(x); }); P.deck.push(id); draw(S,w); } }
  else draw(S,w,R.draw);
  for(const s of P.st.slice()) if(statuses[s.id].stand){ P.sp+=statuses[s.id].stand; rmSt(S,w,s.id); }
  yield* foeTicks(S,w,'start'); if(TEAM) for(const s of P.st.slice()){ const h=statuses[s.id].startHurt; if(!h||S.over!==null||P.hp<=0) continue; const q=pool(S); emit(S,{t:'tick',w,id:s.id}); yield* hurt(S,w,roll(S,h.d,1,q)+(h.plus||0),h.type,{src:s.src,name:statuses[s.id].name,parts:q&&h.plus?[...q,{k:'flat',n:h.plus}]:q}); } }
// wait = התור נגמר בלי Action ובלי תזוזה. רק בשביל היריב הרגיל
function* finish(S){ const w=S.turn, P=S.p[w]; P.wait=P.a&&!P.mu?1:0;
  for(const s of P.st.slice()){ const o=statuses[s.id].endOps, t=foe(S,w); if(o&&S.over===null&&t>=0) { emit(S,{t:'tick',w,id:s.id}); yield* runOps(S,w,t,{name:statuses[s.id].name},o,{}); } }
  if(P.hp>0) yield* foeTicks(S,w,'end'); if(S.over!==null) return;
  // מצב שפוגע בסוף התור של מי שהוא יושב עליו
  if(P.hp>0) for(const s of P.st.slice()){ const h=statuses[s.id].endHurt; if(!h||S.over!==null) continue; const q=pool(S), all=roll(S,h.d,1,q); let n=all; emit(S,{t:'tick',w,id:s.id}); const e=save(S,w,h.save,s.dc||DCof(S.p[s.src]),0,0,{name:statuses[s.id].name}); n=halved(P,e,n,h.half); e.dmg=n; cutTo(q,all,n,e.ev); yield* hurt(S,w,n,h.type,{src:s.src,name:statuses[s.id].name,parts:q}); } if(S.over!==null) return;
  // מי שמסיים תור בשטח נפגע. מי שכבר לכוד בו רק מנסה להשתחרר
  const held=P.st.filter(s=>s.zone).map(s=>s.zone); for(const z of S.zones.slice()) if(under(P,z.cells)&&!held.includes(z.id)&&!zones[z.id].enter) yield* zoneHit(S,w,z); if(S.over!==null) return;
  if(P.hp>0) for(const s of P.st.slice()){ const d=statuses[s.id]; const sv=d.endSave||d.endCheck; if(sv){ if(s.zone&&!held.includes(s.zone)) continue; if(save(S,w,sv,s.dc||DCof(S.p[s.src]),0,!!d.endCheck,{name:d.name,free:1}).ok) rmSt(S,w,s.id); } else if(d.at==='end') rmSt(S,w,s.id); else if(d.n&&!d.bySrc&&!d.foeTurns&&--s.n<=0) rmSt(S,w,s.id); }
  // bySrc: הזמן נספר בסופי התור של מי שגרם למצב
  bySrc(S,w); if(TEAM&&P.hp>0&&classes[P.cls].engulf) engulf(S,w); if(TEAM){ yield* arena(S,w); if(S.over!==null) return; if(S.join) reinforce(S,1); }
  const n=S.p.length; let q=w; do{ q=(q+1)%n; if(q===S.first) S.wrap=1; if(TEAM&&S.p[q].hp<=0) skip(S,q); } while(S.p[q].hp<=0); S.turn=q; }
// אחרי התור של גיבור: מי שהוא חלק מהזירה (minor במקצוע) עושה פעולה קטנה, חוץ מאחרי הגיבור האחרון בסדר. מי שנפל: אין תור ואין פעולה אחריו
// foeTurns על מצב: הזמן נספר בסופי התור של היריבים שלו
function* arena(S,w){ const P=S.p[w]; if(P.hp<=0) return; for(const i of foesOf(S,w)) for(const s of S.p[i].st.slice()) if(statuses[s.id].foeTurns&&--s.n<=0) rmSt(S,i,s.id);
  if(!S.p.some((Q,j)=>j>w&&Q.side===P.side)) return; for(const i of foesOf(S,w)){ const f=classes[S.p[i].cls].minor, a=f&&f(S,DC.engine,i); if(!a) continue; S.turn=i; S.dec=[]; yield* act(S,a); S.turn=w; if(S.over!==null) return; } }
function bySrc(S,w){ S.p.forEach((Q,i)=>{ for(const s of Q.st.slice()) if(statuses[s.id].bySrc&&s.src===w&&--s.n<=0) rmSt(S,i,s.id); }); }
// srcStart: מצב שנגמר בתחילת התור של מי שגרם לו
function srcTick(S,w){ S.p.forEach((Q,i)=>{ for(const s of Q.st.slice()) if(statuses[s.id].srcStart&&s.src===w) rmSt(S,i,s.id); }); }
// התור של מי ששוכב עובר בלעדיו, אבל הזמן של מה שהשאיר על הלוח ממשיך להיספר
function skip(S,q){ for(const z of S.zones) if(z.left!==undefined&&z.src===q) z.left--; dropTrap(S,z=>z.left<=0); srcTick(S,q); bySrc(S,q); }
// ---------- משחק חדש ----------
// o.cls = מקצוע לכל דמות. הצדדים מתחלפים: 0,1,0,1
function create(o){ if(TEAM) return createTeam(o); const S={ rng:o.seed|0, n:0, round:0, wrap:0, turn:o.first, first:o.first, over:null, dec:[], ev:o.log?[]:null, stat:o.stat||null, wall:0, pillars:[], zones:[], p:[] };
  // סידור עמודים אקראי מתוך DC.rules.layouts. כל סידור זהה בסיבוב של 180 מעלות, וגם מקומות ההתחלה
  const Ls=o.layouts||DC.rules.layouts, ly=Ls[Math.floor(rnd(S)*Ls.length)], x=1+Math.floor(rnd(S)*2); S.pillars=(o.pillars||ly).slice(); for(const p of S.pillars) S.wall|=1<<p;
  const R=DC.rules, start=[at(x,H-1),at(W-1-x,0),at(x===1?2:1,H-1),at(x===1?1:2,0)], fs=o.first%2;
  o.cls.forEach((id,w)=>{ const K=classes[id], hp=K.hp+(w%2===fs?0:R.secondHp); S.p.push({ cls:id, side:w%2, pos:start[w], sp:0, mu:0, root:0, lvl:1, hp, max:hp, deck:shuffle(S,DC.decks[id].slice()), hand:[], disc:[], a:1,b:1,m:1,r:1, slots:K.slots?K.slots.start:0, used:{}, tused:{}, st:[], conc:null, started:0 }); });
  for(const P of S.p) deal(S,P,P.side===fs?R.handFirst:R.handSecond);
  return S; }
// 2 נגד 2: ‏o.teams = [[מקצוע,מקצוע],[מקצוע,מקצוע]], הצוות הראשון הוא צד 0.
// Initiative: כל דמות מגלגלת d20 + DEX, ו-S.p מסודר לפי סדר התורות לכל הקרב. אותו צד לא פותח פעמיים ברצף: השנייה מחכה לתור אחד של היריב (held)
function createTeam(o){ if(o.units) return createParty(o); const R=DC.rules, Ls=R.layouts; for(const T of o.teams) if(T.length!==2||T[0]===T[1]) throw Error('צוות: שתי דמויות שונות');
  const S={ rng:o.seed|0, n:0, round:0, wrap:0, turn:0, first:0, over:null, dec:[], ev:o.log?[]:null, stat:o.stat||null, board:W+'x'+H, wall:0, pillars:[], zones:[], p:[] };
  S.pillars=(o.pillars||Ls[Math.floor(rnd(S)*Ls.length)]).slice(); for(const p of S.pillars) S.wall|=1<<p;
  const home=[at(1,H-1),at(W-2,H-1)], L=[]; o.teams.forEach((T,side)=>{ const at=shuffle(S,side?home.map(p=>N-1-p):home.slice()); T.forEach((cls,k)=>{ const d=die(S,20), dex=classes[cls].mods.dex; L.push({ cls, side, pos:at[k], d, dex, tie:rnd(S) }); }); });
  L.sort((a,b)=>b.d+b.dex-a.d-a.dex||b.dex-a.dex||a.tie-b.tie); if(L[0].side===L[1].side){ L[1].held=1; L.splice(1,2,L[2],L[1]); }
  for(const u of L){ const K=classes[u.cls]; S.p.push({ cls:u.cls, side:u.side, pos:u.pos, sp:0, mu:0, root:0, lvl:1, hp:K.hp, max:K.hp, deck:shuffle(S,DC.decks[u.cls].slice()), hand:[], disc:[], a:1,b:1,m:1,r:1, slots:K.slots?K.slots.start:0, used:{}, tused:{}, st:[], conc:null, started:0, init:u.d+u.dex, tmp:0, raised:0 }); }
  emit(S,{t:'init',order:L.map((u,w)=>({ w, side:u.side, d:u.d, dex:u.dex, ...(u.held?{held:1}:{}) }))});
  for(const P of S.p) deal(S,P,R.handFirst);
  return S; }
// קרב של מסע לצוות: 1-3 גיבורים (צד 0) מול 1-4 מפלצות (צד 1), גם כמה מאותו סוג. בלי Initiative: סדר התורות הוא הסדר של units.
// o.units ו-o.join=[{round,units}] = דמויות מוכנות (blank ואז רמה, יד וחפיסה, ב-journey.js). join נכנסות בתחילת הסבב שלהן
function createParty(o){ const S={ rng:o.seed|0, n:0, round:0, wrap:0, turn:0, first:0, over:null, dec:[], ev:o.log?[]:null, stat:o.stat||null, board:W+'x'+H, wall:0, pillars:o.pillars.slice(), zones:[], p:o.units.map(copyUnit), join:(o.join||[]).map(j=>({ round:j.round, fill:j.fill, ph:j.ph, call:j.call, units:j.units.map(copyUnit) })), ...(o.winch?{winch:o.winch.slice(),pulled:[]}:{}) }; for(const p of S.pillars) S.wall|=1<<p; return S; }
const blank=(cls,side,pos)=>{ const K=classes[cls]; return { cls, side, pos, sp:0, mu:0, root:0, lvl:1, hp:K.hp, max:K.hp, deck:[], hand:[], disc:[], a:1,b:1,m:1,r:1, slots:K.slots?K.slots.start:0, used:{}, tused:{}, st:[], conc:null, started:1, init:0, tmp:0, raised:0, ...(K.phases?{ph:1}:{}) }; };
// יד פתיחה: מגרילים שוב עד שהיד עומדת בכללים, אז כל יד חוקית נשארת סבירה באותה מידה
const okHand=h=>{ const r=DC.rules.open; let lo=0,hi=0; for(const id of h){ const l=cards[id].level; if(l<=r.low) lo++; if(l>r.high) hi++; } return lo>=r.minLow&&hi<=r.maxHigh; };
function deal(S,P,n){ const keep=P.hand; for(let i=0;i<4000;i++){ shuffle(S,P.deck); const h=keep.concat(P.deck.slice(-n)); if(okHand(h)){ P.hand=h; P.deck.length-=n; return true; } } return false; }
// picks: שם של קלף, או המקום שלו ביד. שם שמופיע פעמיים = שני העותקים
function mulligan(S,w,picks){ const P=S.p[w], ix=new Set(); if(!picks.length) return; for(const x of picks) ix.add(typeof x==='number'?x:P.hand.findIndex((c,k)=>c===x&&!ix.has(k)));
  const ids=P.hand.filter((_,k)=>ix.has(k)); P.hand=P.hand.filter((_,k)=>!ix.has(k));
  // הקלפים שהוחזרו לא נשלפים שוב, אלא אם בלעדיהם אין יד חוקית
  if(deal(S,P,ids.length)) P.deck.push(...ids); else { P.deck.push(...ids); deal(S,P,ids.length); } shuffle(S,P.deck); }
const copyUnit=P=>({ ...(TEAM?{init:P.init,tmp:P.tmp,raised:P.raised}:{}),...(P.gone?{gone:1}:{}),...(P.ph?{ph:P.ph}:{}),...(P.door?{door:P.door}:{}),cap:P.cap, cls:P.cls,side:P.side,pos:P.pos,sp:P.sp,mu:P.mu,root:P.root,lvl:P.lvl,hp:P.hp,max:P.max,deck:P.deck.slice(),hand:P.hand.slice(),disc:P.disc.slice(),a:P.a,b:P.b,m:P.m,r:P.r,slots:P.slots,used:{...P.used},tused:{...P.tused},st:P.st.map(s=>({...s})),conc:P.conc?{...P.conc}:null,started:P.started });
function clone(S){ return { ...(TEAM?{board:S.board}:{}),...(S.join?{join:S.join}:{}),...(S.winch?{winch:S.winch,pulled:S.pulled}:{}),...(S.goo!==undefined?{goo:S.goo}:{}),...(S.fix?{fix:S.fix.slice()}:{}), rng:S.rng,n:S.n,round:S.round,wrap:S.wrap,turn:S.turn,first:S.first,over:S.over,dec:S.dec.slice(),ev:null,stat:null,wall:S.wall,pillars:S.pillars,zones:S.zones.map(z=>({...z})),p:S.p.map(copyUnit) }; }
return { NB, spot, on, maskOf, under, between, beside, close, air, fixed, immune, border, winches, extras, flank, blank, coming, isPlaced:def=>def.pick==='blast'&&!!SHAPES[def.shape], matesOf, targetsOf, cured, within, host, realOp, bless, helped, burst, inside, pal, closeBy, spent,odds,holyDice,chance,take,create,mulligan,begin,act,finish,legal,blocked,unpaid,moveBlocked,moves,pathOf,moveZones,spots,fallSpots,hideAt,noSneak,sneakWhy,edge,edgeWhy,saveWhy,oaCost,anchor,area,cellsOf,zonesAt,zoneHarm,harms,healRoom,healPlus,shovePath,dist,cover,coverBy,screen,inLine,holds,soft,softBy,STEP,aim,canHit,left,roots,near,unitAt,free,baseSpeed,speed,foe,foesOf,rangeOf,oppOf,defOf,clone,scaled,strikeOp,features,sum,has,mod,prof,AC,atkBonus,DCof,saveBonus,slotMax,okHand,reactions,shuffle,rnd,die,avg,MAXLVL,W,H,N };
}
// speed: משבצות ב-Move, למקצוע שלא קבע אחרת. root: 1 = לחש על היריב שעולה Spell Slot מסיים את ה-Move (כבוי מ-0.7.4). cover: תוספת של Half Cover ל-AC ול-DEX Save. open: לפחות minLow קלפים עד רמה low, ולכל היותר maxHigh קלפים מעל רמה high. draw/pick: שליפה בתור (pick=2: שולפים 2 ובוחרים אחד). clear: הסבב שבו העמודים יורדים מהלוח. critFull: מאיזה סבב Critical Hit מוסיף את המקסימום המלא, ולפניו חצי
// layouts: סידורי העמודים האפשריים, לפי מספר משבצת. בלי שניים שהם תמונת מראה (נבדק ב-test.mjs). o.layouts ב-create מחליף אותם (המסע)
DC.rules={ layouts:[[5,9,10,14],[4,6,13,15],[9,10],[5,6,13,14]], speed:2, root:0, cover:2, handFirst:5, handSecond:6, secondHp:16, open:{ low:3, minLow:2, high:7, maxHigh:1 }, draw:1, pick:1, clear:16, critFull:5 };
DC.makeEngine=make;
DC.engine=make(DC,4,5);
})();
