// node shoot.mjs     מצלם את כל המוקאפים ל-img/, ומחפש טקסט קטן מ-13 וטקסט חתוך
import { createRequire } from 'node:module'; const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
const b=await chromium.launch(), phone=[390,844], desk=[1440,900];
for(const [name,s,[w,h]] of [['dragons','dragons',[1440,760]],['foes','foes',[1440,760]],['board-phone','board',phone],['board-desk','board',desk],['map-phone','map',phone],['map-desk','map',desk],['join-phone','join',phone],['join-desk','join',desk]]){
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2}); p.on('pageerror',e=>console.log(name,e.message)); await p.goto(new URL(`mock.html?s=${s}`,import.meta.url).href); await p.evaluate(()=>document.fonts.ready);
  const bad=await p.evaluate(()=>{ const out=new Set(); for(const e of document.querySelectorAll('#app *')){ if(e.closest('svg')) continue; const r=e.getBoundingClientRect(); if(![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())||!r.width) continue; const cs=getComputedStyle(e); if(parseFloat(cs.fontSize)<13) out.add('קטן '+e.textContent.slice(0,20)); if(r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||r.top<-1) out.add('מחוץ '+e.textContent.slice(0,20)); if(e.clientWidth&&e.scrollWidth>e.clientWidth+1) out.add('חתוך '+e.textContent.slice(0,20)); } return [...out]; });
  console.log(name,bad.length?bad.join(' | '):'תקין'); await p.screenshot({path:new URL(`img/${name}.jpg`,import.meta.url).pathname,type:'jpeg',quality:86}); await p.close(); }
await b.close();
