// node shoot.mjs [f,t] [תיקייה=img] [scale=1] [1440,1920]     מצלם כל מצב ובודק: טקסט קטן, חתוך או מחוץ למסך, כפתור קטן מ-44, וחפיפות בין אזורים, דמויות וקלפים
import { createRequire } from 'node:module'; import fs from 'node:fs'; const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
import { STATES } from './states.mjs';
const opts=(process.argv[2]||'f,t').split(','), dir=process.argv[3]||'img', sc=+(process.argv[4]||1), ws=(process.argv[5]||'1440,1920').split(','); fs.mkdirSync(dir,{recursive:true}); const b=await chromium.launch(), jobs=[]; let fails=0;
for(const o of opts) for(const [m,s] of STATES) for(const [w,h] of [[1440,900],[1920,1080]]) if(ws.includes(String(w))) jobs.push([o,m,s,w,h]);
// צפיפות: דמויות זו מעל זו, גם בשורה העליונה, וגם בוס. רק בדיקה, בלי תמונה
for(const o of opts) for(const [m,x] of [['1','6.2'],['1','18.14'],['2','12.17.2.7'],['2','27.22.12.17'],['b','12.17.22.7'],['b','7.12.17.2'],['b','2.12.17.7']]) for(const s of [1,2]) if(!process.argv[6]) jobs.push([o,m,s,1440,900,x]);
await Promise.all([0,1,2].map(async()=>{ for(let j;j=jobs.shift();){ const [o,m,s,w,h,x]=j, p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:sc}); p.on('pageerror',e=>{ fails++; console.log(o,m,s,w,e.message); }); await p.goto(new URL(`mock.html#${o}-${m}-${s}${x?'-'+x:''}`,import.meta.url).href); await p.evaluate(()=>document.fonts.ready);
  const [bad,inf]=await p.evaluate(()=>{ const out=new Set(), R=e=>e.getBoundingClientRect(), over=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)), ar=r=>r.width*r.height, $$=q=>[...document.querySelectorAll(q)];
    for(const e of $$('#app .mk *')){ if(e.closest('svg:not(.deco)')||e.matches('.hit')) continue; const r=R(e), cs=getComputedStyle(e), k=e.className?.baseVal??e.className; if(!r.width||cs.display==='none') continue;
      if(r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||r.top<-1) out.add(`מחוץ למסך ${k} ${e.textContent.slice(0,20)}`);
      if([...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())){ if(parseFloat(cs.fontSize)<13) out.add(`קטן ${cs.fontSize} ${k} ${e.textContent.slice(0,20)}`); if((e.scrollWidth>e.clientWidth+1||cs.overflowY!=='visible'&&e.scrollHeight>e.clientHeight+3)&&!/inline$/.test(cs.display)&&e.clientWidth) out.add(`חתוך ${k} ${e.textContent.slice(0,24)} ${e.scrollWidth}>${e.clientWidth} ${e.scrollHeight}>${e.clientHeight}`); const pr=R(e.parentElement); if(r.left<pr.left-1||r.right>pr.right+1) if(!e.matches('em')) out.add(`גולש מההורה ${k} ${e.textContent.slice(0,24)}`); }
      if(e.tagName==='BUTTON'&&(r.width<43.5||r.height<43.5)) out.add(`כפתור ${r.width|0}x${r.height|0} ${k}`); }
    for(const c of $$('.card')) if(c.scrollHeight>c.clientHeight+3) out.add(`קלף גולש ${c.textContent.slice(0,20)}`);
    // אזורים: שום אזור לא על אחר. הקלף המוגדל והיד המוגדלת מכסים בכוונה
    const zones=[['לוח',$$('.bd')],['פינה',$$('.cor')],['סיום תור',$$('.end')],['כלים',$$('.tools')],['קלף',$$('.hand .card:not(.hot)')]].flatMap(([n,l])=>l.map(e=>[n,R(e)]));
    for(let i=0;i<zones.length;i++) for(let j=i+1;j<zones.length;j++) if(zones[i][0]!==zones[j][0]&&over(zones[i][1],zones[j][1])>12){ const [a,A]=zones[i],[c,C]=zones[j], y=Math.min(A.bottom,C.bottom)-Math.max(A.top,C.top); out.add(`חפיפה ${a} / ${c} ${y.toFixed(0)}px`); }
    // דמויות ועמודים: לפי הציור עצמו ולא לפי ה-SVG הריק סביבו
    const art=$$('.st').map(e=>{ const l=[...e.querySelectorAll('svg path')].map(R).filter(r=>r.width); return { n:e.className, left:Math.min(...l.map(r=>r.left)), right:Math.max(...l.map(r=>r.right)), top:Math.min(...l.map(r=>r.top)), bottom:Math.max(...l.map(r=>r.bottom)) }; }).map(r=>({ ...r, width:r.right-r.left, height:r.bottom-r.top })); let worst=0;
    for(let i=0;i<art.length;i++) for(let j=i+1;j<art.length;j++){ const f=over(art[i],art[j])/Math.min(ar(art[i]),ar(art[j])); worst=Math.max(worst,f); if(f>.06) out.add(`דמויות מסתירות ${(f*100).toFixed(0)}% ${art[i].n} / ${art[j].n}`); }
    const bd=R(document.querySelector('.bd')); for(const a of art) if(a.top<bd.top-1) out.add(`דמות יוצאת מהלוח למעלה ${a.n}`);
    const g=$$('.tg').map(R); if(g.length>1&&over(g[0],g[1])) out.add('אחוזים חופפים');
    const c=R(document.querySelector('.cell')), f=art.find(a=>a.n.includes('now')); return [[...out],`לוח ${bd.width|0}x${bd.height|0} משבצת ${c.width|0}x${c.height|0} דמות ${f.height|0} הסתרה ${(worst*100).toFixed(1)}%`]; });
  fails+=bad.length; console.log(o,m,s,w,x?'צפיפות '+x:'',inf,bad.length?'\n  '+bad.join('\n  '):'תקין'); if(!x||process.env.ALL) await p.screenshot({path:`${dir}/${o}-${m}${s}-${w}${x?'-'+x:''}.png`}); await p.close(); } })); await b.close(); console.log(fails?`${fails} בעיות`:'הכול תקין');
