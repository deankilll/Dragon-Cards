// משותף לבדיקות של ניסיון התלת-ממד: פתיחת הקובץ, התחלת קרב, ובוט שמשחק דרך אותן נגיעות. הציור עצמו כבוי (still) כדי שהלוגיקה תרוץ מהר בענן.
import fs from 'node:fs'; import { chromium } from './pw.mjs';
export const V=/version:'([^']+)'/.exec(fs.readFileSync(new URL('./src/registry.js',import.meta.url),'utf8'))[1], FILE={ now:new URL(`./dragon-cards-${V}.html`,import.meta.url).href, d3:new URL(`./dragon-cards-3d-${V}.html`,import.meta.url).href };
export async function page(b,which,[w,h],o={}){ const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<900,hasTouch:w<900,deviceScaleFactor:o.dpr||1,...(o.calm?{reducedMotion:'reduce'}:{})}), p=await c.newPage(); p.setDefaultTimeout(o.wait||60000); if(o.init) await p.addInitScript(o.init); p.errs=[]; p.on('pageerror',e=>p.errs.push(e.message)); p.on('console',m=>m.type()==='error'&&p.errs.push(m.text())); await p.goto(FILE[which]); await p.evaluate(tools); if(!o.draw) await p.evaluate(()=>{ if(DC.d3) DC.d3.still=true; }); return p; }
export { chromium };
export function tools(){ const q=s=>document.querySelector(s), nap=ms=>new Promise(r=>setTimeout(r,ms)), T=window.T={ q, nap };
 // seed, מי מתחיל, מהירות
 T.start=(cls,vs,seed,first,speed)=>{ DC.speed=speed; if(DC.ui.V) DC.ui.close(); const R=Math.random; Math.random=()=>first?.8:.2; DC.ui.start(cls,seed,vs); Math.random=R; q('#ok').click(); };
 T.ready=async(ms=20000)=>{ for(const t=performance.now();performance.now()-t<ms;await nap(5)){ const no=q('.react .no'); if(no){ no.click(); continue; } if(DC.ui.state().ready||DC.ui.state().phase==='end') return true; } return false; };
 // הפעולה הבאה של הבוט, כרשימת אלמנטים ללחוץ עליהם לפי הסדר
 T.next=()=>{ const st=DC.ui.state(), re=q('.react .card,.react .yes'); if(st.phase==='end') return 'end'; if(re) return [re]; if(!st.ready) return null; const a=DC.ai.normal(DC.ui.S,st.me); if(!a) return [q('.endb')]; const l=[a.k==='m'?q('.ab[data-x=move]'):a.k==='c'?q(`.hand .card[data-id=${a.id}]`):q(`.ab[data-x=${a.id}]`)]; if(a.to!==undefined){ const d=a.k==='m'?null:DC.engine.defOf(DC.ui.S.p[st.me],a), sh=d&&d.zone&&DC.zones[d.zone].shape, c=sh?[...Array(20).keys()].find(p=>DC.engine.anchor(sh,p)===a.to):a.to; l.push(c); } l.go=1; return l; };
 T.play=async()=>{ for(;;){ await nap(3); const n=T.next(); if(n==='end') return; if(!n) continue; for(const x of n) (typeof x==='number'?q(`.cell[data-p="${x}"]`):x)?.click(); if(n.go) q('.sheet .go')?.click(); } };
 // כל מה שהוצג, לפי הסדר, עם כל השדות
 T.record=()=>{ const H=DC.ui.ev; T.log=[]; for(const k of Object.keys(H)){ const f=H[k]; H[k]=function(e){ T.log.push(JSON.stringify(e)); return f.call(this,e); }; } };
 // האם מה שמצויר נמצא בדיוק איפה שהמנוע אומר
 T.off3=()=>{ const s=DC.d3.stage, V=DC.ui.V, me=DC.ui.state().me, bad=[]; if(!DC.d3.on||!s) return ['3d off']; for(const U of s.units){ const P=V.p[U.w], p=me===0?P.pos:19-P.pos, r=U.rig.root.position, x=p%4-1.5, z=(p/4|0)-2; if(U.goal!==p||Math.hypot(r.x-x,r.z-z)>.01) bad.push(`${P.cls} at ${r.x.toFixed(2)},${r.z.toFixed(2)} want ${p}`); const t=q(`.tok[data-u="${U.w}"]`); if(!t) bad.push('no tok'); } const pl=[...s.pil.keys()].sort().join(), w=V.pillars.map(p=>me===0?p:19-p).sort().join(); if(pl!==w) bad.push('pillars '+pl+' want '+w); return bad; };
 // מרכז המשבצת על הרצפה, בפיקסלים של המסך. fx, fy: נקודה אחרת בתוכה
 T.pt=(p,fx=.5,fy=.5)=>{ const b=q('.board').getBoundingClientRect(), g=q('.board'), a=DC.desk.at(DC.ui.state().me===0?p:19-p,fx,fy); return [b.left+g.clientLeft+a.x/100*g.clientWidth,b.top+g.clientTop+a.y/100*g.clientHeight]; };
}
