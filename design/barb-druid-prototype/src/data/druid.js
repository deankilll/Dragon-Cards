// אבטיפוס זמני לסימולציה בלבד. sub:'land' = הסאבקלאס של ה-SRD, עד שנחליט
DC.addClass({
  id:'druid', name:'Druid', main:'wis', speed:2,
  hp:44, hpUp:8, ac:15, mods:{ str:0, dex:2, con:2, int:1, wis:3, cha:0 }, saves:['int','wis'],
  slots:{ start:2 },
  copies:{ entangle:2, dwave:2, vine:2, spike:2 },
  weapon:{ name:'Quarterstaff', d:[1,8], plus:0, type:'bludgeoning' }, weaponStat:'wis',
  opp:[{ lvl:1, use:'staff' }],
  features:[
    { lvl:1, id:'spellc', name:'Spellcasting' },
    { lvl:2, id:'ws2', name:'Wild Shape: Wolf', mod:{ ws:2 } },
    { lvl:3, id:'landsaidF', sub:'land', name:'Land’s Aid', slots:2 },
    { lvl:4, id:'ws4', name:'Black Bear + WIS 18', mod:{ wis:1 } },
    { lvl:5, id:'can2', name:'Cantrip Upgrade', mod:{ cantrip:1 }, slots:2 },
    { lvl:6, id:'ws6', name:'Wild Shape x3', mod:{ ws:1 } },
    { lvl:7, id:'fury', name:'Elemental Fury: Primal Strike', mod:{ holy:1 }, slots:2 },
    { lvl:8, id:'asi8', name:'WIS 20 + Dire Wolf / Brown Bear', mod:{ wis:1, big:1 } },
    { lvl:9, id:'slot5', name:'5th-level Slots', slots:2 },
    { lvl:10, id:'wardF', sub:'land', name:'Nature’s Ward', mod:{ fireWard:1 } },
  ],
  actions:[
    { id:'pflame', lvl:1, basic:1, cantrip:1, name:'Produce Flame', cost:'a', range:3, ops:[{ op:'atk', kind:'ranged', by:'spell', d:[1,10], mod:1, type:'fire' }] },
    { id:'staff', lvl:1, basic:1, name:'Quarterstaff', cost:'a', melee:1, range:1, ops:[{ op:'strike' }] },
    { id:'wolf', lvl:2, name:'Wolf', cost:'b', shape:'wolf', ops:[{ op:'shape', id:'wolf' }] },
    { id:'bear', lvl:4, name:'Bear', cost:'b', shape:'bear', ops:[{ op:'shape', id:'bear' }] },
    { id:'landsaid', sub:'land', lvl:3, usesWs:1, name:'Land’s Aid', cost:'a', range:3, ops:[{ op:'save', stat:'con', d:[2,6], half:1, type:'necrotic' },{ op:'heal', d:[2,6], cap:.5 }] },
  ],
});
// צורות: HP ונזק לפי SRD 5.1. פגיעה לפי Proficiency + WIS של ה-Druid (הותאם)
const bite=(d,plus,prone)=>({ op:'atk', kind:'melee', by:'weapon', stat:'wis', d, plus, type:'piercing', ...(prone?{on:[{ op:'save', stat:'str', fail:[{ op:'st', id:'prone' }] }]}:{}) });
const claw=(d,plus)=>({ op:'atk', kind:'melee', by:'weapon', stat:'wis', d, plus, type:'slashing' });
const form=(id,name,ac,speed,hp,str,ops)=>({ id,name,ac,speed,hp,str, actions:[
  { id:id+'Atk', lvl:1, basic:1, name, cost:'a', melee:1, range:1, ops },
  { id:'unshape', lvl:1, name:'Human', cost:'b', ops:[{ op:'unshape' }] } ] });
DC.forms={
  wolf:[ form('wolf1','Wolf',13,4,11,1,[bite([2,4],2,1)]), form('wolf2','Dire Wolf',14,4,37,3,[bite([2,6],3,1)]) ],
  bear:[ form('bear1','Black Bear',11,3,19,2,[bite([1,6],2),claw([2,4],2)]), form('bear2','Brown Bear',11,3,34,4,[bite([1,8],4),claw([2,6],4)]) ],
};
DC.addCards('druid', [
  { id:'entangle', level:1, s:1, conc:1, name:'Entangle', cost:'a', pick:'zone', zone:'entangle', range:3, ops:[{ op:'zone', id:'entangle' }] },
  { id:'dheal', level:1, s:1, burn:1, name:'Healing Word', cost:'b', ops:[{ op:'heal', d:[2,4], mod:1, cap:.5 }] },
  { id:'dwave', level:2, s:1, name:'Thunderwave', cost:'a', range:1, ops:[{ op:'save', stat:'con', d:[4,8], half:1, type:'thunder', fail:[{ op:'push', n:2 }] }] },
  { id:'vine', level:2, name:'Vine Lash', cost:'b', beast:1, range:3, ops:[{ op:'atk', kind:'melee', by:'spell', d:[2,6], mod:1, type:'bludgeoning', summon:1, on:[{ op:'pull', n:2 }] }] },
  { id:'spike', level:3, s:2, conc:1, name:'Spike Growth', cost:'a', pick:'zone', zone:'spikes', range:4, ops:[{ op:'zone', id:'spikes' }] },
  { id:'moonbeam', level:3, s:2, conc:1, name:'Moonbeam', cost:'a', pick:'zone', zone:'moon', range:4, ops:[{ op:'zone', id:'moon' },{ op:'st', id:'beam', who:'self' }] },
  { id:'barkskin', level:3, s:2, name:'Barkskin', cost:'b', ops:[{ op:'st', id:'bark', who:'self' }] },
  { id:'dpounce', level:4, name:'Pounce', cost:'am', melee:1, pick:'charge', beast:1, ops:[{ op:'dash' },{ op:'strike' }] },
  { id:'calll', level:5, s:3, conc:1, name:'Call Lightning', cost:'a', range:4, ops:[{ op:'conc', id:'storm', who:'self' },{ op:'save', stat:'dex', d:[5,10], half:1, type:'lightning' }] },
  { id:'pack', level:5, s:3, conc:1, name:'Conjure Animals', cost:'a', range:3, ops:[{ op:'conc', id:'pack', who:'self' },{ op:'save', stat:'dex', d:[4,10], half:1, type:'slashing' }] },
  { id:'thick', level:6, name:'Thick Hide', cost:'r', beast:1, react:{ on:'damage', reduce:{ d:[1,10], lvl:1 } } },
  { id:'dice', level:7, s:4, name:'Ice Storm', cost:'a', range:4, ops:[{ op:'save', stat:'dex', d:[5,8], d2:[5,6], half:1, type:'cold' },{ op:'st', id:'icy' }] },
  { id:'woodland', level:7, s:4, conc:1, name:'Conjure Woodland Beings', cost:'a', ops:[{ op:'conc', id:'woods', who:'self' }] },
  { id:'roar', level:8, name:'Primal Roar', cost:'b', beast:1, range:3, ops:[{ op:'save', stat:'wis', fail:[{ op:'st', id:'poisoned' }] }] },
  { id:'dplague', level:9, s:5, conc:1, name:'Insect Plague', cost:'a', pick:'zone', zone:'locusts', range:4, ops:[{ op:'zone', id:'locusts' }] },
  { id:'dmass', level:10, s:5, burn:1, name:'Mass Cure Wounds', cost:'a', ops:[{ op:'heal', d:[5,8], mod:1, cap:.5 }] },
]);
Object.assign(DC.statuses,{
  bark:{ name:'Barkskin', acMin:17, n:4, worth:8 },
  beam:{ name:'Moonbeam', grant:'movebeam', tie:'moon', worth:0 },
  storm:{ name:'Call Lightning', grant:'boltd', worth:16 },
  pack:{ name:'Conjure Animals', grant:'packd', worth:15 },
  woods:{ name:'Woodland Beings', foeTick:{ at:'end', r:1, save:'wis', d:[6,8], half:1, type:'force' }, worth:16 },
});
Object.assign(DC.zones,{
  entangle:{ name:'Entangle', shape:'sq2', castSave:'str', st:'restrained', once:1, slow:1, foes:1, worth:5 },
  spikes:{ name:'Spike Growth', shape:'sq3', step:{ d:[3,4], type:'piercing' }, slow:1, harm:5, worth:9 },
  moon:{ name:'Moonbeam', shape:'sq2', save:'con', d:[4,10], type:'radiant', worth:9 },
});
Object.assign(DC.granted,{
  movebeam:{ id:'movebeam', name:'Move Moonbeam', cost:'b', pick:'zone', zone:'moon', range:4, perTurn:1, ops:[{ op:'movezone', id:'moon' }] },
  boltd:{ id:'boltd', name:'Lightning', cost:'a', range:4, perTurn:1, ops:[{ op:'save', stat:'dex', d:[5,10], half:1, type:'lightning' }] },
  packd:{ id:'packd', name:'Pack', cost:'b', range:4, place:1, perTurn:1, ops:[{ op:'save', stat:'dex', d:[3,10], half:1, type:'slashing', summon:1 }] },
});
