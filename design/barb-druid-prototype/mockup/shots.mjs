import {createRequire} from 'node:module'; const {chromium}=createRequire('/')('playwright');
const b=await chromium.launch(); const only=process.argv[2];
const scenes={
 normal:{st:[],foe:[],pos:[14,10]}, sheet:{st:[['rage',2]],foe:[],pos:[14,10],tap:1}, rage:{st:[['rage',2]],foe:[],pos:[14,10]}, reck:{st:[['rage',2],['reckless']],foe:[],pos:[14,10]}, foereck:{side:'fighter',st:[],foe:[['rage',3],['reckless']],pos:[14,10]} };
for(const [dv,vp] of [['phone',{width:390,height:844}],['desk',{width:1280,height:800}]]) for(const bk of ['axe','mask','mane']) for(const [k,s] of Object.entries(scenes)){
 if(bk!=='axe'&&k!=='reck') continue; const n=`${dv}-${bk}-${k}`; if(only&&!n.includes(only)) continue;
 const p=await b.newPage({viewport:vp,deviceScaleFactor:2,isMobile:dv==='phone',hasTouch:dv==='phone'}); const er=[]; p.on('pageerror',e=>er.push(e.message));
 await p.goto('file://'+process.cwd()+'/ui/dragon-cards-0.10.6.html'); await p.evaluate(()=>document.fonts.ready);
 const r=await p.evaluate(async([s,bk])=>{ globalThis.BK=bk; const E=DC.engine; const me=s.side||'barbarian', foe=me==='barbarian'?'fighter':'barbarian'; let seed=4;
   DC.ui.start(me,seed,foe); await new Promise(r=>setTimeout(r,300)); const S=DC.ui.S; const free=[...Array(20).keys()].filter(q=>!S.pillars.includes(q)); 
   S.turn=0; S.first=0; document.querySelector('#ok').click(); return S.pillars; },[s,bk]);
 await p.waitForFunction(()=>DC.ui.state().ready,null,{timeout:20000}).catch(()=>er.push('not ready'));
 await p.waitForTimeout(500);
 await p.evaluate(([s])=>{ const S=DC.ui.S, V=DC.ui.V; const free=q=>!S.pillars.includes(q); let a=-1; for(const q of [13,14,10,9]) if(free(q)&&free(q-4)){ a=q; break; } const me=DC.ui.state().me, m0=me===0?a:19-a, f0=me===0?a-4:19-(a-4);
   for(const X of [S]){ const P=X.p[me], F=X.p[1-me]; P.pos=m0; F.pos=f0; for(const Q of [P,F]){ Q.lvl=5; Q.max=Q.cls==='barbarian'?70:Q.max+32; Q.hp=Math.round(Q.max*.7); }
     P.st=s.st.map(([id,n])=>({id,src:me,n:n??1})); F.st=s.foe.map(([id,n])=>({id,src:1-me,n:n??1})); const B=[P,F].find(q=>q.cls==='barbarian'); B.slots=1; if(B.st.some(s=>s.id==='reckless')) B.tused.reckless=1; if(B.st.some(s=>s.id==='rage')) B.tused.rage=1; if(P.cls==='barbarian') P.hand=['cleave','shrug','sleap','warcry','bonebreak','worldbreak']; } DC.ui.sync(); },[s]);
 // מצייר מחדש דרך פתיחה וסגירה של בחירה
 await p.evaluate(()=>{ const c=document.querySelector('.hand .card'); c&&c.click(); }); await p.waitForTimeout(150); await p.evaluate(()=>document.querySelector('.sheet .x')?.click()); await p.waitForTimeout(700);
 if(s.tap){ await p.evaluate(()=>document.querySelector('.ab[data-x=reckless]').click()); await p.waitForTimeout(700); }
 await p.screenshot({path:`${n}.png`}); console.log(n,er.join('|')||'ok'); await p.close(); }
await b.close();
