// סימולציה לתכנון של מסע 2. לא קוד משחק: קורא את game/src ומשנה את המנוע רק בזיכרון, כדי למדוד 3 נגד 1.
// node dragon.mjs [קרבות=400] [two=1] [hand=3 max=5] [alone=1] [miss=0.15] [novice=0.15] [hp=520 ...]
// miss = הסיכוי ששחקן לא יוצא מהסימון. novice = חלק הפעולות שהן אקראיות. alone=1 = הכלל של היום (כל מי שנשאר מקבל עוד Action)
import fs from 'node:fs'; import vm from 'node:vm';
const ORDER=['registry.js','data/statuses.js','data/fighter.js','data/wizard.js','data/rogue.js','data/cleric.js','engine.js','ai.js','data/monsters.js','data/duo.js','duo-ai.js'];
// מה שחייב להשתנות ב-engine.js כדי שקרב של 1, 2 או 3 דמויות נגד מפלצות בכלל יתחיל
const PATCH=[
  ["for(const T of o.teams) if(T.length!==2||T[0]===T[1]) throw Error('צוות: שתי דמויות שונות');",
   ""],
  ["const home=[at(1,H-1),at(W-2,H-1)]",
   "const home=[at(1,H-1),at(W-2,H-1),at(W>>1,H-1)]"],
  ["const at=shuffle(S,side?home.map(p=>N-1-p):home.slice());",
   "const at=side&&o.foeAt?o.foeAt:shuffle(S,(side?home.map(p=>N-1-p):home).slice(0,T.length===1?3:T.length)); if(T.length===1&&!o.foeAt) at.sort((a,b)=>Math.abs(X(a)-2)-Math.abs(X(b)-2));"],
  ["if(L[0].side===L[1].side){",
   "if(o.foesLast) L.sort((a,b)=>a.side-b.side); else if(L[0].side===L[1].side&&L[2]){"],
  ["deck:shuffle(S,DC.decks[u.cls].slice())",
   "deck:shuffle(S,((o.decks||{})[u.cls]||DC.decks[u.cls]||[]).slice())"],
  ["for(const P of S.p) deal(S,P,R.handFirst);\n  return S; }\n// יד",
   "for(const P of S.p) if(P.deck.length) deal(S,P,R.handFirst);\n  return S; }\n// יד"],
  ["if(TEAM&&S.p.some(Q=>Q.side===P.side&&Q.hp<=0)){",
   "if(TEAM&&!classes[P.cls].monster&&(DC.rules.aloneAll||!matesOf(S,w).length)&&S.p.some(Q=>Q.side===P.side&&Q.hp<=0)){"],
];
for(const f of ORDER){ let s=fs.readFileSync(new URL('../../../game/src/'+f,import.meta.url),'utf8'); if(f==='engine.js') for(const [a,b] of PATCH){ if(s.split(a).length!==2) throw Error('engine.js השתנה, צריך לעדכן את PATCH: '+a.slice(0,60)); s=s.replace(a,()=>b); } vm.runInThisContext(s,{filename:f}); }
export const DC=globalThis.DC, D=DC.duo, E=D.engine, A=D.ai; D.rules.aloneAll=0;
const real=E.harms; E.harms=(S,z,w)=>D.zones[z.id].warn?S.p[z.src].side!==S.p[w].side:real(S,z,w);
const base={ monster:1, hpUp:0, features:[], saves:[] };
export const N={ hp:520, ac:15, bite:[2,10], bplus:18, breath:[12,6], small:[2,6], splus:7, hit:4 };
const {W}=E; const X=p=>p%W,Y=p=>p/W|0;
export function leaves(S,t,m){ if(!(m>>S.p[t].pos&1)) return true; let occ=S.wall; const busy=new Set(); S.p.forEach((Q,i)=>{ if(i===t) return; if(Q.hp<=0||Q.side===S.p[t].side) busy.add(Q.pos); else occ|=1<<Q.pos; }); let cur=[S.p[t].pos], seen=new Set(cur); for(let k=0;k<E.baseSpeed(S.p[t]);k++){ const nx=[]; for(const p of cur) for(const q of E.STEP[p]) if(!seen.has(q)&&!(occ>>q&1)){ seen.add(q); if(!(m>>q&1)&&!busy.has(q)) return true; nx.push(q); } cur=nx; } return false; }
function breathCells(S,w){ const P=S.p[w]; let b=0,bv=-1; for(const q of E.NB[P.pos]) for(const shape of ['cone3','line']){ const m=E.burst(S,P.pos,{shape},q); const h=E.foesOf(S,w).filter(i=>m>>S.p[i].pos&1); if(!h.length||!h.every(i=>leaves(S,i,m))) continue; const v=h.length*10+E.cellsOf(m).length/10; if(v>bv){ bv=v; b=m; } } return b; }
Object.assign(D.zones,{ breath:{ name:'Fire Breath', warn:1, harm:90, worth:0 } });
Object.assign(D.statuses,{ inhale:{ name:'x', n:999, worth:0, noReact:1 }, spent:{ name:'y', bad:1, foeAdv:1, at:'start', worth:0 } });
const a=(o)=>({op:'atk',kind:'melee',by:'weapon',mod:1,type:'slashing',...o});
export function dragon(){ D.classes.dragon={ ...base, id:'dragon', name:'Dragon', main:'str', speed:3, hp:N.hp, ac:N.ac, mods:{str:4,dex:0,con:4,int:2,wis:1,cha:3}, weapon:{name:'Rend',d:N.bite,plus:N.bplus,type:'slashing'}, opp:[{lvl:1,use:'rend'}],
 actions:[{id:'rend',lvl:1,basic:1,attack:1,name:'Rend',cost:'a',melee:1,range:1,ops:[a({hit:N.hit,count:2,d:N.bite,plus:N.bplus})]},
 {id:'tail',lvl:1,name:'Tail Swipe',cost:'',melee:1,range:1,ops:[a({hit:N.hit,d:N.small,plus:N.splus})]},
 {id:'ray',lvl:1,name:'Fiery Ray',cost:'',range:3,ops:[{op:'atk',kind:'ranged',by:'weapon',hit:N.hit,d:N.small,plus:N.splus,type:'fire'}]},
 {id:'mark',lvl:1,cost:'',ops:[{op:'mark',id:'breath',cells:breathCells},{op:'st',id:'inhale',who:'self'}]},
 {id:'breath',lvl:1,name:'Fire Breath',cost:'',ops:[{op:'clear',ids:['inhale']},{op:'fall',id:'breath',on:[{op:'save',stat:'dex',dc:15,d:N.breath,half:1,type:'fire'}]}]},
 {id:'pant',lvl:1,cost:'',ops:[{op:'st',id:'spent',who:'self'}]}] }; }
export const steps=(S,w,a,b)=>{ let occ=S.wall; S.p.forEach((Q,i)=>{ if(i!==w&&Q.hp>0) occ|=1<<Q.pos; }); const seen=new Set([a]); let cur=[a]; for(let k=0;k<20;k++){ if(cur.some(p=>E.dist(p,b)===1)) return k; const nx=[]; for(const p of cur) for(const q of E.STEP[p]) if(!seen.has(q)&&!(occ>>q&1)){ seen.add(q); nx.push(q); } cur=nx; if(!cur.length) break; } return 20+E.dist(a,b); };
export const can=(S,w,id,t)=>S.over===null&&S.p[w].hp>0&&!E.blocked(S,w,E.defOf(S.p[w],{k:'x',id}),t);
export function toward(S,w,t){ const P=S.p[w],T=S.p[t]; if(E.dist(P.pos,T.pos)===1) return null; let b=null,bv=steps(S,w,P.pos,T.pos); for(const m of E.moves(S,w)){ const v=steps(S,w,m.to,T.pos)+m.n*.01; if(v<bv){ bv=v; b=m.to; } } return b; }
export const run=(S,ac)=>A.drive(E.act(S,ac),S);
function dragonTurn(S,st){ const w=S.turn,P=S.p[w], f=()=>P.hp/P.max, ph=f()>.6?1:f()>.25?2:3; st.phase=Math.max(st.phase,ph);
  const z=S.zones.find(z=>z.src===w&&z.id==='breath'); if(z){ run(S,{k:'x',id:'breath'}); if(S.over!==null) return; if(ph===3) run(S,{k:'x',id:'pant'}); }
  if(ph>=2&&S.pillars.length&&!z){ const p=S.pillars[0]; S.wall&=~(1<<p); S.pillars=S.pillars.filter(q=>q!==p); }
  const t=E.foe(S,w), m=toward(S,w,t); if(m!==null) run(S,{k:'m',to:m}); if(S.over===null&&P.hp>0&&can(S,w,'rend',t)) run(S,{k:'x',id:'rend',t});
  if(S.over===null&&P.hp>0&&(!z||ph===3)&&breathCells(S,w)) run(S,{k:'x',id:'mark'}); }
function legend(S,by,st){ const w=S.p.findIndex(P=>P.cls==='dragon'), P=S.p[w]; if(S.over!==null||P.hp<=0||S.p[by].hp<=0) return; const was=S.turn; S.turn=w; const id=can(S,w,'tail',by)?'tail':can(S,w,'ray',by)&&E.cover(S,P.pos,S.p[by].pos)===0?'ray':null; if(id){ st[id]=(st[id]||0)+1; run(S,{k:'x',id,t:by}); } if(S.over===null) S.turn=was; }
const base0=A.normal; let FIX=1; export function hero(S,w,miss=0){ const a=base0(S,w); if(a||!FIX) return a; if(miss&&E.rnd(S)<miss) return null; const X=A.plan(S,w); if(!X||E.moveBlocked(S,w)) return null; let b=null,bv=X.risk(S.p[w].pos)-1; for(const m of E.moves(S,w)){ if(E.moveZones(S,w,m).length) continue; const v=X.risk(m.to)+m.cost; if(v<bv){ bv=v; b=m; } } return b&&{k:'m',to:b.to}; }
export function play(seed,team,o={}){ D.rules.aloneAll=o.alone||0; D.rules.handFirst=o.hand||4; D.rules.handMax=o.max||7; FIX=o.nofix?0:1; dragon(); const lv=o.lvl||6;
  const S=E.create({ seed, teams:[team,['dragon']], foesLast:1 }), st={ phase:1, acts:0, turns:0, hand:0, falls:0, onMark:0, marks:0 };
  for(const P of S.p) if(P.side===0){ const C=D.classes[P.cls]; P.lvl=lv; let h=C.hp+C.hpUp*(lv-1); for(const x of C.features) if(x.lvl<=lv) h+=x.hp||0; P.max=P.hp=h; P.slots=E.slotMax(P); P.started=0; }
  let g=0; while(S.over===null&&g++<300){ A.drive(E.begin(S),S); const w=S.turn; if(S.over!==null) break; if(D.classes[S.p[w].cls].monster){ if(S.p[w].hp>0) dragonTurn(S,st); }
    else { const z=S.zones.find(z=>z.id==='breath'); if(S.p[w].hp>0){ st.turns++; st.hand+=S.p[w].hand.length; for(let k=0;k<25&&S.over===null&&S.p[w].hp>0;k++){ let a; if(o.novice&&E.rnd(S)<o.novice){ const L=E.legal(S,w); a=L[Math.floor(E.rnd(S)*L.length)]; } a??=hero(S,w,o.miss||0); if(!a) break; st.acts++; run(S,a); } if(z&&z.cells>>S.p[w].pos&1) st.onMark++; if(z) st.marks++; } }
    if(S.over===null){ A.drive(E.finish(S),S); if(!D.classes[S.p[w].cls].monster) legend(S,w,st); } }
  return { ...st, win:S.over===0, open:S.over===null, rounds:S.round, up:S.p.filter(P=>P.side===0&&P.hp>0).length }; }
export function many(n,team,o){ const G=[]; for(let i=0;i<n;i++) G.push(play(i*7919+17,team,o)); const s=k=>G.reduce((t,g)=>t+(g[k]||0),0)/n; const r=G.map(g=>g.rounds).sort((a,b)=>a-b); return { team:team.join('+'), win:+(100*s('win')).toFixed(1), open:G.filter(g=>g.open).length, rounds:+s('rounds').toFixed(1), p10:r[n*.1|0], p90:r[n*.9|0], heroTurns:+s('turns').toFixed(1), actsPerTurn:+(s('acts')/s('turns')).toFixed(2), hand:+(s('hand')/s('turns')).toFixed(1), standing:+s('up').toFixed(2), onMark:+(100*s('onMark')/s('marks')).toFixed(0), tail:+s('tail').toFixed(1), ray:+s('ray').toFixed(1) }; }
if(process.argv[1]?.endsWith('dragon.mjs')){ const n=+process.argv[2]||400, o={}; for(const x of process.argv.slice(3)){ const [k,v]=x.split('='); if(k in N) N[k]=JSON.parse(v); else o[k]=JSON.parse(v); } const C=['fighter','wizard','rogue','cleric'], T=o.two?C.flatMap((a,i)=>C.slice(i+1).map(b=>[a,b])):C.map(x=>C.filter(y=>y!==x)); for(const t of T) console.log(JSON.stringify(many(n,t,o))); }
