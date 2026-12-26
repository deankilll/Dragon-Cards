import fs from 'node:fs'; import vm from 'node:vm'; import { ORDER } from './sim.mjs';
for(const f of ORDER) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),{filename:f});
const DC=globalThis.DC,E=DC.engine; const S=E.create({seed:5,first:0,cls:['druid','fighter'],log:1,pillars:[5,9,10,14]});
const run=g=>{ let r=g.next(); while(!r.done) r=g.next(null); };
run(E.begin(S)); const D=S.p[0],F=S.p[1]; D.lvl=3; D.slots=4; D.hand=['spike','vine']; D.pos=17; F.pos=3; F.lvl=3;
const sp=E.spots(S,0,DC.cards.spike).filter(s=>s.cells>>F.pos&1); run(E.act(S,{k:'c',id:'spike',to:sp[0].to}));
console.log('cells',E.cellsOf(S.zones[0].cells), 'F hp', F.hp, 'at',F.pos);
run(E.finish(S)); run(E.begin(S)); const ms=E.moves(S,1); console.log('fighter moves', ms.map(m=>m.to+':'+E.pathOf(m).join('>')+' c'+m.cost.toFixed(1)).join(' | '));
let ev0=S.ev.length; if(ms.length){ const m=ms.find(m=>E.pathOf(m).length>=1); run(E.act(S,{k:'m',to:m.to})); console.log('F hp after move',F.hp,'mu',F.mu, S.ev.slice(ev0).map(e=>e.t+(e.n!==undefined?':'+e.n:'')).join(' ')); }
run(E.finish(S)); run(E.begin(S)); ev0=S.ev.length; const t=E.foe(S,0); if(!E.blocked(S,0,DC.cards.vine,t)){ run(E.act(S,{k:'c',id:'vine'})); console.log('vine',S.ev.slice(ev0).map(e=>e.t+(e.n!==undefined?':'+e.n:'')+(e.how?':'+e.how:'')).join(' ')); } else console.log('vine blocked',E.blocked(S,0,DC.cards.vine,t));
// rage, resistance, wild shape overflow
const T=E.create({seed:9,first:0,cls:['barbarian','druid'],log:1}); run(E.begin(T)); const B=T.p[0],W=T.p[1]; run(E.act(T,{k:'x',id:'rage'})); console.log('rage', B.st.map(s=>s.id), B.slots); let h=B.hp; const g=(function*(){})();
run(E.finish(T)); console.log('rage after idle turn:', B.st.map(s=>s.id));
run(E.begin(T)); W.lvl=4; run(E.act(T,{k:'x',id:'bear'})); console.log('form',W.form, 'AC',E.AC(W),'speed',E.speed(W),'acts',E.actions(W).map(a=>a.id), 'cards', W.hand.map(c=>c+':'+E.unpaid(T,1,DC.cards[c])));
