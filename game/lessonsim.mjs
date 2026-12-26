// השיעור של קרב 1: תורות 1-3 לפי התסריט, ומתור 4 שחקן מתחיל (רבע מהפעולות אקראיות). node lessonsim.mjs [2000]
import { files, load } from './journeysim.mjs';
const DC=load(await files()), E=DC.engine, A=DC.ai, J=DC.journey, N=+(process.argv[2]||2000);
const act=(S,a)=>{ const d=J.scripted(S)&&S.turn===0&&J.LESSON.dice[S.round]?.[a.id]; if(d) S.fix=d.slice(); A.drive(E.act(S,a),S); delete S.fix; };
const goblins=S=>{ for(const a of (J.scripted(S)?J.goblinScript:DC.classes[S.p[S.turn].cls].brain)(S,E)){ A.drive(E.act(S,a),S); if(S.over!==null) break; } };
let win=0, rounds=0, open=0; const starts=new Set(), alive=new Set();
for(let g=0;g<N;g++){ const S=J.create(J.newRun(),0,g*7919+17,{ lesson:1 }), P=S.p[0];
  let k=0; while(S.over===null&&k++<240){ const w=S.turn; A.drive(E.begin(S),S); if(S.over!==null) break;
    if(w!==0) goblins(S);
    else if(S.round<=3){ const s=J.LESSON.steps.filter(x=>x.r===S.round&&!x.info);
      for(const st of s){ if(st.free){ const to=E.moves(S,0).find(m=>[2,3].filter(c=>E.dist(m.to,c)===1).length===2).to; act(S,{k:'m',to}); const t=g&1?2:3; act(S,g&2?{k:'x',id:'sword',t}:{k:'c',id:'heavy',t}); } else if(st.a.k!=='e') act(S,st.a); } }
    else { if(S.round===4) starts.add(JSON.stringify([S.p.map(q=>q.hp)])), alive.add(S.p.slice(1).filter(q=>q.hp>0).length);
      for(let i=0;i<12&&S.over===null;i++){ let a=null; if(E.rnd(S)<.25){ const L=E.legal(S,0); if(L.length) a=L[Math.floor(E.rnd(S)*L.length)]; } a??=A.normal(S,0); if(!a||a.k==='e') break; act(S,a); } }
    if(S.over===null) A.drive(E.finish(S),S); }
  if(S.over===0) win++; else if(S.over===null) open++; rounds+=S.round; }
console.log(JSON.stringify({ n:N, who:'novice', win:+(100*win/N).toFixed(1), open, rounds:+(rounds/N).toFixed(1), goblinsAt4:[...alive], hpAt4:[...starts] }));
