// אב-טיפוס של כלל הראשים בלבד. לא חלק מהמשחק, ולא נוגע ב-game/.
// הכול רץ על המנוע של 2 נגד 2 כמו שהוא. מה שאין במנוע (ראש שנכרת, גדם, שריפה, צמיחה, לפידים) נעשה כאן, בין פעולה לפעולה.
//   node design/journey-3/heads-sim.mjs [300] [rule=once|endless|srd|stop10] [who=normal|novice] [burn=all|half|none] [wake=on|off] [hpx=1]
// hpx = פי כמה HP לגיבורים. רק כדי לבדוק אם קרב יכול להימשך בלי סוף כשהם לא נופלים. קרב נעצר בסבב 60 ונספר כ-open
// rule: once = ראש שצמח לא צומח שוב. endless = צומח תמיד. stop10 = צומח עד סבב 10. srd = כמו endless, אבל בלי סבב חסד: הצמיחה באותו סוף סבב
import os from 'node:os'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
import fs from 'node:fs'; import vm from 'node:vm';
// אותם קבצים של game/src, ישר למנוע. לא מייבאים את journeysim.mjs ב-worker, כי הוא מפעיל שם את ה-worker שלו
const files=async()=>(await import('../../game/journeysim.mjs')).files(), load=l=>{ for(const f of l) vm.runInThisContext(fs.readFileSync(new URL('../../game/src/'+f,import.meta.url),'utf8'),{filename:f}); return globalThis.DC; };
// שחקן שרואה סימון יוצא ממנו בסוף התור (אותו כלל כמו ב-journeysim.mjs)
function leave(S,E,w){ const hot=p=>S.zones.some(z=>z.cells>>p&1&&E.harms(S,z,w)); if(S.over!==null||S.p[w].hp<=0||!hot(S.p[w].pos)) return null; const F=E.foesOf(S,w), L=E.moves(S,w).filter(m=>!hot(m.to)).sort((a,b)=>!!a.oa-!!b.oa||a.n-b.n||Math.min(...F.map(t=>E.dist(a.to,S.p[t].pos)))-Math.min(...F.map(t=>E.dist(b.to,S.p[t].pos)))); return L.length?{ k:'m', to:L[0].to }:null; }
const PAIRS=[['fighter','wizard'],['fighter','rogue'],['fighter','cleric'],['wizard','rogue'],['wizard','cleric'],['rogue','cleric']];
// החפיסות של 2 נגד 2, בלי מה שלא עושה כלום מול ראשים: הם לא זזים, ולכן Restrained, ‏Prone ו"בלי Move" לא חלים עליהם
const OUT=['net','web','caltropsC','pillarfall','command'];
// יד פתיחה: לפחות 2 קלפים שאפשר לשחק בסבב הראשון (ברמה, ולא Reaction), ולכל היותר אחד מעל הרמה
const okHand=(D,h,lvl)=>h.filter(id=>D.cards[id].level<=lvl&&D.cards[id].cost!=='r').length>=2&&h.filter(id=>D.cards[id].level>lvl).length<=1;
// הלוח 5×6, משבצת = y*5+x. השורה העליונה = האגם, חמישה מקומות לראשים. ‏fires = מדורות: מי שצמוד לוקח לפיד בחינם, ולפיד אחד סוגר ראש אחד
// wake: על כל כריתה מתעורר ראש ישן אחד מהמים, כל עוד יש כאלה, גם אם שורפים את הגדם
// סבבי הכיוון. 0 = המספרים של האב-טיפוס הראשון, ברמות החדשות.
// first/again = HP של ראש בהתחלה ושל ראש שצמח או התעורר. ‏k = כפולת הנזק של הראשים, ו-kn = של נשיכה ושאגה בלבד, שפוגעות רק מקרוב. ‏hotkill: 1 = ראש שנהרג באש נסגר מיד. ‏sear = נזק לכל ראש חי כששורפים גדם בלפיד. ‏far = מאיזה מרחק הלפיד מגיע לגדם
export const CFG=[ { first:60, again:40, k:1, hotkill:1, sear:0, far:1 },
  { first:110, again:70, k:1.6, hotkill:0, sear:0, far:1 },
  { first:110, again:70, k:1.85, hotkill:0, sear:12, far:1 },
  { first:110, again:70, k:2.05, kn:1.5, hotkill:0, sear:18, far:1 },
  { first:125, again:80, k:2.28, kn:1.6, hotkill:0, sear:25, far:1 } ];
export const NUM={ max:5, fires:[15,19], pillars:[15,17,19], at:[21,23], start:['jaw','ember','venom'], slots:{ frost:0, ember:1, jaw:2, venom:3, roar:4 } };
const ORDER=['jaw','ember','venom','frost','roar'], LAST=60;
function setup(D,c){ const E=D.engine, base={ monster:1, hpUp:0, features:[], saves:[], fixed:1, speed:0, ac:15, main:'str', mods:{ str:5, dex:1, con:5, int:-4, wis:0, cha:-2 } };
  const far=(S,w)=>E.foesOf(S,w).sort((a,b)=>E.dist(S.p[w].pos,S.p[a].pos)-E.dist(S.p[w].pos,S.p[b].pos)||S.p[a].hp-S.p[b].hp), can=(S,w,id,t)=>!E.blocked(S,w,E.defOf(S.p[w],{k:'x',id}),t);
  const one=id=>function*(S,E){ const w=S.turn, t=far(S,w).find(t=>can(S,w,id,t)); if(t!==undefined) yield { k:'x', id, t }; };
  // האש: עמודה ברוחב 2 מול הגיבור שנבחר, מהחוף עד סוף הלוח. תמיד צעד אחד הצידה מוציא ממנה
  const stream=(S,w,E)=>{ const F=E.foesOf(S,w); let b=null, bv=0; for(let x=0;x<4;x++){ let m=0; for(let y=1;y<6;y++) m|=3<<y*5+x; const v=F.filter(t=>m>>S.p[t].pos&1).length; if(v>bv){ bv=v; b=m; } } return b||0; };
  function* ember(S,E){ const w=S.turn; if(S.zones.some(z=>z.id==='h3fire'&&z.src===w)) yield { k:'x', id:'burst' }; else yield { k:'x', id:'aim' }; }
  D.zones.h3fire={ name:'אש', icon:'fire', warn:1, look:'mark', fall:'fire', harm:21, worth:0, text:'' };
  const atk=(id,o,range,brain=one(id))=>({ ...base, id, name:id, weapon:{ name:id, d:[1,10], plus:0, type:'piercing' }, opp:[{ lvl:1, use:id }], brain, actions:[{ id, lvl:1, basic:1, name:id, icon:'bite', cost:'', range, ops:[o] }] });
  const kn=c.kn??c.k, dice=([n,f],k=c.k)=>[Math.max(1,Math.round(n*k)),f], save=(stat,d,type,fail,k)=>({ op:'save', stat, dc:13, d:dice(d,k), half:1, type, ...(fail?{fail}:{}) });
  const FEAR={ jaw:[2,6], ember:[9,0], venom:[9,4], frost:[4,5], roar:[3,5] }, add=K=>{ K.fear=(S,E,t,w,p)=>E.dist(p,S.p[t].pos)<=FEAR[K.id][0]?FEAR[K.id][1]:0; D.classes[K.id]=K; D.decks[K.id]=[]; };
  add(atk('jaw',{ op:'atk', kind:'melee', by:'weapon', hit:1, d:dice([2,10],kn), mod:1, plus:Math.round(8*kn), type:'piercing' },2));
  add({ ...atk('ember',null,9,ember), actions:[{ id:'aim', lvl:1, basic:1, name:'aim', icon:'fire', cost:'', ops:[{ op:'mark', id:'h3fire', cells:stream }] },{ id:'burst', lvl:1, name:'burst', icon:'fire', cost:'', ops:[{ op:'fall', id:'h3fire', on:[save('dex',[10,6],'fire')] }] }], opp:[{ lvl:1, use:'aim' }] });
  add(atk('venom',save('con',[5,6],'poison',[{ op:'st', id:'poisoned' }]),9));
  add(atk('frost',{ op:'atk', kind:'ranged', by:'weapon', hit:1, d:dice([4,8]), type:'cold', on:[{ op:'st', id:'frost' }] },4));
  add(atk('roar',save('str',[4,8],'thunder',[{ op:'push', n:2 }],kn),3)); }
export function fight(DC,pair,seed,o){ const D=DC.duo, E=D.engine, A=D.ai, real=E.realHarms??=E.harms; E.harms=(S,z,w)=>D.zones[z.id].warn?S.p[z.src].side!==S.p[w].side:real(S,z,w);
  const c=CFG[o.cfg], T={ rng:seed|0 }, [L,CAP]=o.level, hero=(id,i)=>{ const K=D.classes[id], P=E.blank(id,0,NUM.at[i]), all=D.decks[id].filter(x=>!OUT.includes(x)&&D.cards[x].level<=CAP); P.lvl=L; P.cap=CAP; P.started=0; P.max=K.hp+K.hpUp*(L-1)+K.features.reduce((h,x)=>h+(x.lvl<=L&&x.hp||0),0); P.max=P.hp=P.max*o.hpx; P.slots=E.slotMax(P); do E.shuffle(T,all); while(!okHand(D,all.slice(-D.rules.handFirst),L)); P.hand=all.splice(-D.rules.handFirst); P.deck=all; return P; };
  // הכלל של 2 נגד 2: רמה אחת בכל סבב. המנוע מחזיר למי שהרימו אותו רמות לפי מספר הסבב, בהנחה שהתחילו ברמה 1, ולכן כאן משלימים אותן מהרמה הראשונה של הקרב
  const back=[0,0], catchUp=()=>{ for(const i of [0,1]){ const P=S.p[i]; if(!P.raised||back[i]||P.hp<=0) continue; back[i]=1; const K=D.classes[P.cls], due=Math.min(CAP,L-1+S.round-(i>S.turn?1:0)); while(P.lvl<due){ P.lvl++; const f=K.features.filter(f=>f.lvl===P.lvl); P.max+=(K.hpUp+f.reduce((n,x)=>n+(x.hp||0),0))*o.hpx; if(K.slots) P.slots=Math.min(E.slotMax(P),P.slots+f.reduce((n,x)=>n+(x.slots||0),0)); } P.hp=Math.floor(P.max*D.rules.raise); } };
  const head=id=>{ const P=E.blank(id,1,NUM.slots[id]); P.cap=1; const on=NUM.start.includes(id); P.max=c.first; P.hp=on?c.first:0; return P; };
  const S=E.create({ seed:T.rng, units:[...pair.map(hero),...ORDER.map(head)], pillars:NUM.pillars, log:1 });
  // st: on = חי, stump = גדם, none = עוד לא היה, shut = נסגר לתמיד. grown = כבר צמח פעם אחת
  const H=Object.fromEntries(ORDER.map((id,k)=>[k+2,{ id, st:NUM.start.includes(id)?'on':'none', grown:0, cut:0 }])), C={ cuts:0, burns:0, hot:0, grew:0, most:3 }, has=[0,0]; let wake=0;
  const lake=()=>{ for(const k in H) { const b=1<<NUM.slots[H[k].id]; if(H[k].st==='on') S.wall&=~b; else S.wall|=b; } }, stumps=()=>Object.keys(H).filter(k=>H[k].st==='stump').map(Number);
  const by=p=>NUM.fires.some(q=>E.dist(p,q)===1), look=()=>{ const old=stumps(); for(const k in H) if(H[k].st==='on'&&S.p[k].hp<=0){ const e=S.ev.filter(e=>e.t==='dmg'&&e.w===+k).pop(), by=S.p[S.turn], hot=e&&(e.type==='fire'||by.side===0&&by.st.some(s=>s.id==='flame')&&e.type!=='force'); C.cuts++; wake++; H[k].cut=S.round; if(hot&&c.hotkill){ H[k].st='shut'; C.hot++; } else H[k].st=H[k].grown&&o.rule==='once'?'shut':'stump'; } 
    // לחש אש על שטח סוגר גם גדם שבתוכו, אם בכלל שורפים
    for(const e of S.ev) if(e.t==='blast'&&o.burn!=='none'){ const d=D.cards[e.id]; if(!d?.ops?.some(q=>q.type==='fire')) continue; const wl=S.wall; S.wall=0; for(const q of NUM.pillars) S.wall|=1<<q; const m=E.burst(S,S.p[e.w].pos,d,e.to); S.wall=wl; for(const k of old) if(H[k].st==='stump'&&m>>NUM.slots[H[k].id]&1){ H[k].st='shut'; C.hot++; } }
    S.ev.length=0; catchUp();
    for(const i of [0,1]) if(!has[i]&&S.p[i].hp>0&&by(S.p[i].pos)) has[i]=1; lake(); };
  const run=g=>{ A.drive(g,S); look(); }, sear=()=>{ if(c.sear) for(const k in H) if(H[k].st==='on'&&S.over===null){ const P=S.p[k]; P.hp=Math.max(1,P.hp-c.sear); } };
  const close=k=>{ H[k].st='shut'; C.burns++; }, hot=p=>S.zones.some(z=>z.cells>>p&1&&E.harms(S,z,S.turn));
  const goTo=(w,ok)=>{ const m=E.moves(S,w).filter(m=>ok(m.to)).sort((a,b)=>hot(a.to)-hot(b.to)||!!a.oa-!!b.oa||a.n-b.n)[0]; if(m) run(E.act(S,{ k:'m', to:m.to })); return !!m; };
  // הלפיד והשריפה, כמו ששחקן היה עושה: לוקחים לפיד כשדורכים עליו, שורפים ב-Bonus Action מצמוד. Wizard יכול לשרוף ב-Action עם Fire Bolt ממרחק 4
  function fire(w,end){ const P=S.p[w]; if(o.burn==='none'||P.hp<=0||S.over!==null) return; if(!has[w]&&P.cls!=='wizard'&&(end||stumps().length)) goTo(w,by);
    for(const k of stumps()){ if(o.burn==='half'&&E.rnd(S)<.5) continue; const q=NUM.slots[H[k].id]; if(has[w]&&P.b>0&&H[k].st==='stump'&&(E.dist(P.pos,q)<=c.far||goTo(w,p=>E.dist(p,q)<=c.far))&&S.p[w].hp>0){ P.b--; has[w]=0; close(k); sear(); look(); } else if(P.cls==='wizard'&&P.a>0&&(E.dist(P.pos,q)<=4||goTo(w,p=>E.dist(p,q)<=4))){ P.a--; close(k); } } }
  function grow(){ for(const k of stumps()){ if(o.rule!=='srd'&&S.round<=H[k].cut) continue; if(o.rule==='stop10'&&S.round>10){ H[k].st='shut'; continue; } const up=n=>{ H[n].st='on'; H[n].grown=1; const P=S.p[n]; P.max=P.hp=c.again; P.st=[]; P.gone=0; P.pos=NUM.slots[H[n].id]; C.grew++; }; up(k); }
    if(S.round===3) wake++; // הראש שמתעורר בתחילת סבב 4, גם אם לא כרתו
    const asleep=Object.keys(H).filter(n=>H[n].st==='none'); if(o.wake!=='off') for(;wake>0;wake--){ const n=asleep.shift(); if(n){ H[n].st='on'; const P=S.p[n]; P.max=P.hp=c.again; P.st=[]; P.gone=0; P.pos=NUM.slots[H[n].id]; } }
     C.most=Math.max(C.most,Object.values(H).filter(h=>h.st==='on').length); lake(); }
  lake(); let g=0; while(S.over===null&&S.round<LAST&&g++<2000){ run(E.begin(S)); if(S.over!==null) break; const w=S.turn, P=S.p[w], br=D.classes[P.cls].brain;
    if(P.hp>0){ if(br){ for(const a of br(S,E)){ run(E.act(S,a)); if(S.over!==null) break; } }
      else { fire(w); for(let i=0;i<14&&S.over===null&&P.hp>0;i++){ let a=null; if(o.who==='novice'&&E.rnd(S)<.25){ const l=E.legal(S,w); if(l.length) a=l[Math.floor(E.rnd(S)*l.length)]; } a??=A.normal(S,w); if(!a||a.k==='e') break; run(E.act(S,a)); } fire(w,1); if(o.who!=='novice'){ const m=leave(S,E,w); if(m) run(E.act(S,m)); } } }
    if(S.over===null){ run(E.finish(S)); if(S.over===null&&S.wrap) grow(); } }
  return { win:S.over===0, open:S.over===null, round:S.round, hp:S.p.slice(0,2).reduce((n,P)=>n+Math.max(0,P.hp)/P.max,0)/2, down:+S.p.slice(0,2).some(P=>P.hp<=0||P.raised), ...C }; }
const arg=(k,d)=>(process.argv.find(x=>x.startsWith(k+'='))||k+'='+d).split('=')[1];
if(!isMainThread){ const j=workerData, DC=load(j.files); setup(DC.duo,CFG[j.o.cfg]); const out=[]; for(let g=j.from;g<j.to;g++) out.push(fight(DC,j.pair,g*7919+17,j.o)); parentPort.postMessage(out); }
else if(process.argv[1]===fileURLToPath(import.meta.url)){ const n=+(process.argv.find(x=>/^\d+$/.test(x))||300), o={ rule:arg('rule','once'), who:arg('who','normal'), burn:arg('burn','all'), wake:arg('wake','on'), level:arg('level','7-10').split('-').map(Number), cfg:+arg('cfg',0), hpx:+arg('hpx',1) }, list=await files(), cpu=os.cpus().length, avg=(l,f)=>l.reduce((s,x)=>s+f(x),0)/Math.max(1,l.length);
  console.log(JSON.stringify({ ...o, ...CFG[o.cfg] })); for(const pair of PAIRS){ const G=(await Promise.all([...Array(cpu)].map((_,i)=>new Promise((r,j)=>{ const k=new Worker(fileURLToPath(import.meta.url),{ workerData:{ files:list, pair, o, from:Math.floor(n*i/cpu), to:Math.floor(n*(i+1)/cpu) } }); k.on('message',r); k.on('error',j); })))).flat(), R=G.map(x=>x.round).sort((a,b)=>a-b);
    console.log(pair.join('+').padEnd(16),'win',(100*avg(G,x=>+x.win)).toFixed(1).padStart(5)+'%','open',G.filter(x=>x.open).length,'rounds',avg(G,x=>x.round).toFixed(1),'p90',R[n*.9|0],'max',R[n-1],'| cuts',avg(G,x=>x.cuts).toFixed(1),'torch/bolt',avg(G,x=>x.burns).toFixed(1),'by fire',avg(G,x=>x.hot).toFixed(1),'grew',avg(G,x=>x.grew).toFixed(1),'most',avg(G,x=>x.most).toFixed(1),'| down',(100*avg(G,x=>x.down)).toFixed(0)+'%','hp left',(100*avg(G.filter(x=>x.win),x=>x.hp)).toFixed(0)+'%'); } }
