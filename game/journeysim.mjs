// מסע 1 על הקוד האמיתי של המשחק: node journeysim.mjs [1000] [normal|novice|blind|hard] [fights=1,2,3,4] [j2] [s20] [classes.ogre.hp=200 ...]
// normal = היריב הרגיל משחק את ה-Fighter. novice = רבע מהפעולות מהלך חוקי אקראי. hard = המתכנן (איטי). היעד נמדד ב-normal.
// משבצות מסומנות של בוס: normal ו-hard רואים ומתחמקים (ב-1 נגד 1 אין סימון כזה, אז ה-AI של המשחק לא מכיר אותו). blind = כמו normal ולא רואה. novice לא רואה, חוץ מ-novice+ שרואה.
// path=value: מספר אחר לבדיקה, מהשורש DC, בלי לשנות את הקוד.
import fs from 'node:fs'; import vm from 'node:vm'; import os from 'node:os'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
// ‏sim.mjs מריץ worker משלו כשמייבאים אותו מתוך worker, אז רשימת הקבצים עוברת אליו מהתהליך הראשי
export const files=async()=>[...(await import('./sim.mjs')).ORDER,'data/monsters.js','journey.js','journey2.js'];
export function load(list){ for(const f of list) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),{filename:f}); return globalThis.DC; }
export function sets(DC,l){ for(const s of l){ const i=s.indexOf('='), k=s.slice(0,i).split('.'), last=k.pop(); let o=DC; for(const x of k) o=o[x]; if(!(last in o)) throw Error('אין '+s); o[last]=JSON.parse(s.slice(i+1)); } }
const SEES=['normal','hard','novice+'];
// השחקן רואה סימון: ה-AI קורא E.harms, והמנוע עצמו לא משתמש בעותק הזה
function see(DC,on){ const E=DC.engine, real=E.realHarms??=E.harms; E.harms=on?(S,z,w)=>DC.zones[z.id].warn?S.p[z.src].side!==S.p[w].side:real(S,z,w):real; }
export const TARGET=[97,[92,95],[90,93],[85,88]], TARGET2=[93];
// מה שעובר לקרב 2. בלי בחירת שיפורים (PICK=0) יש רק עליית רמה
export const runFor=(DC,fi,seed,J=DC.journey)=>{ const run=J.newRun(); for(let f=0;f<fi;f++){ J.won(run); if(run.pick!==null) J.take(run,J.REWARDS[f][(Math.imul(seed,2654435761)>>>8)%3].id); } return run; };
export function fight(DC,fi,seed,who,samples=20,J=DC.journey){ see(DC,SEES.includes(who)); const E=DC.engine, A=DC.ai, st={ src:{}, marks:0, marked:0, over:0, foeTurns:0 }; let plain=0; const stat={ play(){}, use(){}, draw(){}, dmg:(w,n,o)=>{ if(w!==0){ st.src[o]=(st.src[o]||0)+n; if(o!=='Smash'&&o!=='Petrifying Gaze') plain+=n; } } }, S=J.create(runFor(DC,fi,seed,J),fi,seed,{ stat });
  if(!J.FIGHTS[fi].deck){ const k=J.FIGHTS[fi].keep?.length||0; E.mulligan(S,0,S.p[0].hand.slice(k).map((id,i)=>DC.cards[id].level>J.LEVELS[fi]+1?i+k:-1).filter(i=>i>=0)); }
  let turns=0, mine=0, noAtk=0;
  while(S.over===null&&turns++<240){ const w=S.turn; plain=0; if(w===0) for(const z of S.zones) if(DC.zones[z.id].warn){ st.marks++; if(z.cells>>S.p[0].pos&1) st.marked++; } const br=DC.classes[S.p[w].cls].brain; A.drive(E.begin(S),S); if(S.over!==null) break;
    if(br){ for(const a of br(S,E)){ A.drive(E.act(S,a),S); if(S.over!==null) break; } }
    else { let atk=0; for(let i=0;i<12&&S.over===null;i++){ let a=null; if(who==='hard') a=A.choose(S,{ samples, depth:S.p.length }); else { if(who.startsWith('novice')&&E.rnd(S)<.25){ const L=E.legal(S,0); if(L.length) a=L[Math.floor(E.rnd(S)*L.length)]; } a??=A.normal(S,0); } if(!a||a.k==='e') break; if(a.k!=='m'){ const D=E.defOf(S.p[0],a); if(D.range||D.pick==='charge') atk=1; } A.drive(E.act(S,a),S); } mine++; if(!atk) noAtk++; }
    if(S.over===null) A.drive(E.finish(S),S); if(w!==0){ st.foeTurns++; if(plain>S.p[0].max/3) st.over++; } }
  return { ...st, win:S.over===0, open:S.over===null, round:S.round, hp:S.p[0].hp/S.p[0].max, lvl:S.p[0].lvl, mine, noAtk }; }
const sum=(l,f)=>l.reduce((s,x)=>s+f(x),0), pc=(a,b)=>b?+(100*a/b).toFixed(1):0;
if(!isMainThread){ const j=workerData, DC=load(j.files); sets(DC,j.sets); const out=[]; for(let g=j.from;g<j.to;g++) out.push(fight(DC,j.f,g*7919+17,j.who,j.samples,DC[j.j])); parentPort.postMessage(out); }
else if(process.argv[1]===fileURLToPath(import.meta.url)){ const a=process.argv.slice(2), j2=a.includes('j2'), n=+(a.find(x=>/^\d{2,}$/.test(x))||1000), who=a.filter(x=>/^(normal|novice\+?|blind|hard)$/.test(x)), fights=(a.find(x=>x.startsWith('fights='))||(j2?'fights=1':'fights=1,2,3,4')).slice(7).split(',').map(x=>x-1), samples=+(a.find(x=>/^s\d+$/.test(x))||'s20').slice(1);
  const list=await files(), set=a.filter(x=>/^\w+\.[\w.]+=/.test(x));
  for(const f of fights) for(const w of who.length?who:['normal','novice']){ const W=Math.min(os.cpus().length,n), G=(await Promise.all([...Array(W)].map((_,i)=>new Promise((r,j)=>{ const k=new Worker(fileURLToPath(import.meta.url),{ workerData:{ j:j2?'journey2':'journey', sets:set, files:list, f, who:w, samples, from:Math.floor(n*i/W), to:Math.floor(n*(i+1)/W) } }); k.on('message',r); k.on('error',j); })))).flat(), win=G.filter(g=>g.win);
    const r=G.map(g=>g.round).sort((x,y)=>x-y), src={}; for(const g of G) for(const k in g.src) src[k]=(src[k]||0)+g.src[k]/n; for(const k in src) src[k]=Math.round(src[k]);
    console.log(JSON.stringify({ fight:f+1, who:w, n, win:pc(win.length,n), goal:w==='normal'?(j2?TARGET2:TARGET)[f]:undefined, open:G.filter(g=>g.open).length||undefined, rounds:+(sum(G,g=>g.round)/n).toFixed(1), p10:r[n*.1|0], p90:r[n*.9|0], hpLeft:pc(sum(win,g=>g.hp),win.length), noAtk:pc(sum(G,g=>g.noAtk),sum(G,g=>g.mine)), lvl:+(sum(G,g=>g.lvl)/n).toFixed(1), ...(f>1?{ overThird:pc(sum(G,g=>g.over),sum(G,g=>g.foeTurns)), src }:{}) })); } }
