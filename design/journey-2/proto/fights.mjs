// קרבות 1-6 של מסע 2, הערכה בלבד: node fights.mjs [קרבות=300] [1,2,5] [owlbear.hp=200 ...]
import { D,E,A,steps,can,toward,run,hero,leaves } from './dragon.mjs';
const base={ monster:1, hpUp:0, features:[], saves:[] }, atk=(o)=>({op:'atk',kind:'melee',by:'weapon',mod:1,type:'slashing',...o});
const mk=(id,o,acts)=>D.classes[id]={ ...base,id,name:id,main:'str',mods:{str:3,dex:1,con:2,int:0,wis:0,cha:0},weapon:{name:'x',d:[1,6],plus:0,type:'slashing'},opp:[{lvl:1,use:acts[0].id}],actions:acts.map(a=>({lvl:1,cost:'a',...a})),...o };
const mel=(id,o,range=1)=>({id,basic:1,attack:1,name:id,melee:1,range,ops:[atk(o)]});
Object.assign(D.zones,{ song:{name:'Luring Song',warn:1,harm:14,worth:0}, puff:{name:'Fire Breath',warn:1,harm:60,worth:0} });
D.statuses.pack={name:'Pack',n:999,worth:0,adv:1}; D.statuses.fort={name:'Undead Fortitude',n:999,worth:0,deathWard:1};
export const M={ kobold:{hp:16,ac:12,d:[1,6],p:3}, kobold2:{hp:40,ac:12,d:[1,6],p:9}, zombie:{hp:42,ac:8,d:[1,8],p:20}, owlbear:{hp:230,ac:13,d:[2,8],p:20}, troll:{hp:170,ac:13,d:[2,6],p:15,regen:25}, harpy:{hp:120,ac:11,d:[2,6],p:15}, wyrm:{hp:280,ac:14,d:[2,8],p:18,br:[10,6]} };
export function setup(id){ const m={...M,kobold:id===6?M.kobold2:M.kobold};
 mk('kobold',{speed:3,hp:m.kobold.hp,ac:m.kobold.ac},[mel('dag',{hit:1,d:m.kobold.d,plus:m.kobold.p})]);
 mk('zombie',{speed:1,hp:m.zombie.hp,ac:m.zombie.ac},[mel('slam',{hit:2,d:m.zombie.d,plus:m.zombie.p})]);
 mk('owlbear',{speed:4,hp:m.owlbear.hp,ac:m.owlbear.ac},[mel('rend',{hit:3,count:2,d:m.owlbear.d,plus:m.owlbear.p})]);
 mk('troll',{speed:3,hp:m.troll.hp,ac:m.troll.ac},[mel('rend',{hit:3,count:2,d:m.troll.d,plus:m.troll.p})]);
 D.classes.gob={...D.classes.goblin,hp:24}; const C=D.classes.gob; C.actions=C.actions.map(a=>({...a})); 
 mk('harpy',{speed:3,hp:m.harpy.hp,ac:m.harpy.ac},[mel('claw',{hit:3,d:m.harpy.d,plus:m.harpy.p}),{id:'sing',cost:'',ops:[{op:'mark',id:'song',cells:(S,w)=>{let c=0;for(let p=0;p<E.N;p++) if(p!==S.p[w].pos&&!(S.wall>>p&1)&&E.dist(p,S.p[w].pos)<=3&&E.cover(S,S.p[w].pos,p)<2) c|=1<<p; return c;}}]},{id:'song',cost:'',ops:[{op:'fall',id:'song',on:[{op:'save',stat:'wis',dc:14,d:[2,6],type:'psychic',fail:[{op:'pull',n:2}]}]}]}]);
 mk('wyrm',{speed:3,hp:m.wyrm.hp,ac:m.wyrm.ac},[mel('rend',{hit:3,count:2,d:m.wyrm.d,plus:m.wyrm.p}),{id:'inh',cost:'',ops:[{op:'mark',id:'puff',cells:(S,w)=>puff(S,w)}]},{id:'puff',cost:'',ops:[{op:'fall',id:'puff',on:[{op:'save',stat:'dex',dc:14,d:m.wyrm.br,half:1,type:'fire'}]}]}]); }
function puff(S,w){ let b=0,bv=0; for(const q of E.NB[S.p[w].pos]){ const c=E.burst(S,S.p[w].pos,{shape:'cone2'},q), h=E.foesOf(S,w).filter(i=>c>>S.p[i].pos&1); if(h.length>bv&&h.every(i=>leaves(S,i,c))){ bv=h.length; b=c; } } return b; }
const T1={ wizard:['missile','missile','burning','burning','misty','shatter','shatter','shieldspell'], cleric:['gbolt','gbolt','healword','healword','faithcard','faithcard','command','macesmite'], rogue:['bolt','bolt','help','help','trip','trip','hitrun','uncanny'] };
const full=c=>D.decks[c].slice(); const deck=(c,n)=>{ if(c==='fighter'||n>=20) return full(c); const l=T1[c].slice(), rest=full(c); for(const x of T1[c]){ const i=rest.indexOf(x); if(i>=0) rest.splice(i,1); } rest.sort((a,b)=>D.cards[a].level-D.cards[b].level); return l.concat(rest.slice(0,n-8)); };
export const F=[
 { id:1, foes:['kobold','kobold','kobold','kobold'], at:[1,3,7,0], lvl:3, cap:6, teams:[['fighter']] },
 { id:2, foes:['zombie','zombie','zombie','zombie','zombie'], at:[1,2,3,0,4], lvl:3, cap:6, teams:[['fighter','wizard']], n:{wizard:8} },
 { id:3, foes:['owlbear'], at:[2], lvl:4, cap:7, teams:[['fighter','cleric']], n:{cleric:8} },
 { id:4, foes:['troll','gob','gob'], at:[2,0,4], lvl:5, cap:8, teams:[['fighter','rogue']], n:{rogue:8} },
 { id:5, foes:['harpy','harpy','zombie','zombie'], at:[0,4,1,3], lvl:5, cap:9, teams:'pairs', n:{wizard:20,cleric:16,rogue:12} },
 { id:6, foes:['wyrm','kobold','kobold'], at:[2,0,4], lvl:6, cap:10, teams:'three', n:{wizard:20,cleric:20,rogue:16} } ];
const C=['fighter','wizard','rogue','cleric'];
export function play(f,seed,team,o){ setup(f.id); D.rules.handFirst=o.hand||4; D.rules.handMax=o.max||7; const decks={}; for(const c of team) decks[c]=deck(c,(f.n||{})[c]||20);
 const S=E.create({seed,teams:[team,f.foes],foeAt:f.at,foesLast:1,decks,pillars:o.pillars}); const st={turns:0,acts:0}; for(const P of S.p) if(!P.side){ const K=D.classes[P.cls]; P.lvl=f.lvl; P.cap=f.cap; let h=K.hp+K.hpUp*(f.lvl-1); for(const x of K.features) if(x.lvl<=f.lvl) h+=x.hp||0; P.max=P.hp=h; P.slots=E.slotMax(P); } else { P.cap=1; if(P.cls==='zombie') P.st.push({id:'fort',n:999,left:0,src:0,dc:0}); for(const q of [P.pos]) if(S.wall>>q&1){ S.wall&=~(1<<q); S.pillars=S.pillars.filter(x=>x!==q); } }
 const by={}, seen=[]; let last={}; S.ev=[]; let g=0;
 const track=()=>{ for(;S.ev.length;){ const e=S.ev.shift(); if(e.t==='dmg'){ const a=S.turn; (by[e.w]??=new Set()).add(a); last[e.w]=a; } } };
 while(S.over===null&&g++<400){ A.drive(E.begin(S),S); const w=S.turn,P=S.p[w]; track(); if(S.over!==null) break;
  if(P.side===0){ if(P.hp>0){ st.turns++; for(let k=0;k<25&&S.over===null&&P.hp>0;k++){ let a; if(o.novice&&E.rnd(S)<o.novice){ const L=E.legal(S,w); a=L[Math.floor(E.rnd(S)*L.length)]; } a??=hero(S,w,o.miss||0); if(!a) break; st.acts++; run(S,a); track(); } } }
  else if(P.hp>0){ const c=P.cls; let t=E.foe(S,w);
   if(c==='owlbear'&&last[w]!==undefined&&S.p[last[w]].hp>0&&S.p[last[w]].side===0) t=last[w];
   if(c==='troll'){ if((by[w]?.size||0)<2&&P.hp<P.max&&S.round>1){ P.hp=Math.min(P.max,P.hp+M.troll.regen); st.regen=(st.regen||0)+1; } by[w]=new Set(); }
   if(c==='kobold'){ // הכי הרבה חברים לידו
     const near=E.foesOf(S,w).map(i=>[i,S.p.filter((Q,j)=>j!==w&&Q.side===1&&Q.hp>0&&E.dist(Q.pos,S.p[i].pos)===1).length*3-E.dist(P.pos,S.p[i].pos)]).sort((a,b)=>b[1]-a[1]); t=near[0][0]; }
   const zz=S.zones.find(z=>z.src===w); if(zz){ run(S,{k:'x',id:zz.id}); track(); if(S.over!==null) break; }
   if(S.p[t].hp<=0) t=E.foe(S,w); if(t<0||P.hp<=0){ A.drive(E.finish(S),S); track(); continue; }
   const m=toward(S,w,t); if(m!==null) run(S,{k:'m',to:m}); track(); if(S.over!==null) break; const id=D.classes[c].actions[0].id; let tt=S.p[t].hp>0&&can(S,w,id,t)?t:E.foesOf(S,w).find(i=>can(S,w,id,i));
   if(tt!==undefined&&P.hp>0){ if(c==='kobold'&&S.p.some((Q,j)=>j!==w&&Q.side===1&&Q.hp>0&&E.dist(Q.pos,S.p[tt].pos)===1)) P.st.push({id:'pack',n:9,left:0,src:w,dc:0}); run(S,{k:'x',id,t:tt}); P.st=P.st.filter(s=>s.id!=='pack'); track(); }
   if(S.over===null&&P.hp>0&&!zz){ if(c==='harpy') run(S,{k:'x',id:'sing'}); if(c==='wyrm'&&puff(S,w)) run(S,{k:'x',id:'inh'}); } }
  if(S.over===null) A.drive(E.finish(S),S); track(); }
 return {...st,win:S.over===0,rounds:S.round,open:S.over===null}; }
const n=+process.argv[2]||300, only=process.argv[3]?.split(',').map(Number); for(const x of process.argv.slice(4)){ const [k,v]=x.split('='),[a,b]=k.split('.'); M[a][b]=JSON.parse(v); }
for(const f of F){ if(only&&!only.includes(f.id)) continue; const T=f.teams==='pairs'?C.flatMap((a,i)=>C.slice(i+1).map(b=>[a,b])):f.teams==='three'?C.map(x=>C.filter(y=>y!==x)):f.teams; for(const t of T){ const r=o=>{ let w=0,rd=0,tn=0,op=0,rg=0; for(let i=0;i<n;i++){ const g=play(f,i*7919+11,t,o); w+=g.win; rd+=g.rounds; tn+=g.turns; op+=g.open; rg+=g.regen||0; } return `${(100*w/n).toFixed(0)}% ${(rd/n).toFixed(1)}r ${(tn/n).toFixed(1)}t ${op?'open'+op:''} ${rg?'regen'+(rg/n).toFixed(1):''}`; }; console.log(f.id,t.join('+'),'| regular',r({miss:.15}),'| novice',r({miss:.5,novice:.15})); } }
