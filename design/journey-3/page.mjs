// node page.mjs     בונה index.html (דף אחד) מ-PLAN.md. התמונות ב-img/ (קודם node shoot.mjs)
import fs from 'node:fs'; import vm from 'node:vm';
const here=new URL('.',import.meta.url), rd=f=>fs.readFileSync(new URL(f,here),'utf8');
globalThis.DC={ classes:{} }; vm.runInThisContext(rd('art.js')); const hero=DC.h3art.hydra('b',5);
const inline=t=>t.replace(/([.,:]) (?=[A-Za-z0-9])/g,'$1 \u200f').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code dir="ltr">$1</code>');
let out='', list='', table=null, pics=[], nav=[], n=0;
const fig=([alt,src])=>`<figure class="${/phone/.test(src)?'ph':'wide'}"><a href="${src}" target="_blank"><img src="${src}" alt="${alt}" loading="lazy"></a><figcaption>${alt}</figcaption></figure>`;
const close=()=>{ if(list){ out+=`</${list}>`; list=''; }
  if(table){ const [h,...rows]=table, num=rows.every(r=>r.slice(1).every(c=>c.replace(/<[^>]+>/g,'').length<9)); out+=`<div class="tw${num?' scroll':''}"><table class="${num?'num':'stack'}"><thead><tr>${h.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>`<td data-l="${h[i].replace(/<[^>]+>/g,'').replace(/"/g,'&quot;')}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; table=null; }
  if(pics.length){ const ph=pics.filter(p=>/phone/.test(p[1])), de=pics.filter(p=>!/phone/.test(p[1])); // טלפון ליד המחשב של אותו מסך. שלושה או יותר: כל הטלפונים בשורה אחת
    out+=ph.length>=3?`<div class="three">${ph.map(fig).join('')}</div><div class="three">${de.map(fig).join('')}</div>`:ph.map((p,i)=>`<div class="pair">${fig(p)}${de[i]?fig(de[i]):''}</div>`).join(''); pics=[]; } };
for(const l of rd('PLAN.md').split('\n').slice(1)){ let m;
  if(m=l.match(/^(#{1,3}) (.*)/)){ close(); const k=m[1].length; if(k===2){ n++; nav.push([n,m[2].split(':')[0].replace(/^[א-ת]\. /,'')]); } out+=`<h${k}${k===2?` id="s${n}"`:''}>${inline(m[2])}</h${k}>`; }
  else if(m=l.match(/^!\[(.*)\]\((.*)\)$/)){ if(!pics.length) close(); pics.push([m[1],m[2]]); }
  else if(l.startsWith('|')){ if(/^\|[-|]+\|$/.test(l)) continue; if(!table) close(); (table??=[]).push(l.slice(1,-1).split('|').map(x=>inline(x.trim()))); }
  else if(m=l.match(/^(-|\d+\.) (.*)/)){ const k=m[1]==='-'?'ul':'ol'; if(list!==k){ close(); out+=`<${k}>`; list=k; } out+=`<li>${inline(m[2])}</li>`; }
  else if(l.trim()){ close(); out+=`<p>${inline(l)}</p>`; } else if(!pics.length) close(); }
close();
fs.writeFileSync(new URL('index.html',here),`<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><title>ההיידרה: תוכנית</title><meta name="claude:search" content="Plan and mockups for the third adventure of Dragon Cards, a browser card battle game: five fights for two heroes ending with a five headed hydra, level ranges per fight, large monsters, one hydra with five necks, win rates per pair after four tuning rounds, decks and build order. Hebrew, dark lake colours with gold."><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700;800&family=Frank+Ruhl+Libre:wght@700;800&display=swap">
<style>
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:64px}body{color-scheme:dark;margin:0;background:#10202a;color:#f4ecdb;font:17px/1.6 Assistant,Arial,sans-serif;overflow-x:clip}
header{background:radial-gradient(ellipse at 50% 70%,#3f8ea6,#153644 72%);text-align:center;padding:28px 16px 0;overflow:hidden}header svg{display:block;width:min(100%,620px);height:auto;margin:0 auto}header h1{font-size:clamp(44px,8vw,72px);color:#ffd98a;margin:0}header p{margin:6px 0 0;font-size:19px;font-weight:600}
h1,h2,h3{font-family:'Frank Ruhl Libre',Georgia,serif;text-align:center;line-height:1.12;text-wrap:balance}h2{font-size:36px;margin:64px 0 16px;color:#ffd98a}h3{font-size:25px;margin:38px 0 10px}
nav{display:flex;gap:6px;overflow-x:auto;background:#0b171e;padding:8px 16px;position:sticky;top:0;z-index:5}nav a{flex:none;color:#f4ecdb;text-decoration:none;font-weight:700;font-size:15px;padding:10px 12px;border-radius:10px;min-height:44px;display:grid;place-items:center}nav a:hover,nav a:focus-visible{background:#1d5a68}@media(min-width:1240px){nav{justify-content:center}}
main{max-width:1180px;margin:auto;padding:8px 16px 72px}main>p,main>ul,main>ol{max-width:760px;margin-inline:auto}li{margin:7px 0}ul,ol{padding-inline-start:24px}b{color:#fff}
.tw{margin:16px 0}table{border-collapse:collapse;width:100%;font-size:16px;line-height:1.45}th,td{padding:10px 12px;text-align:start;vertical-align:top;border-bottom:1px solid #2f5260}th{background:#1d4a58;color:#fff;font-weight:700}td:first-child{font-weight:700}@media(min-width:701px){.stack td:first-child{white-space:nowrap}}.num{max-width:900px;margin-inline:auto}.num :is(th,td):not(:first-child){text-align:center;font-variant-numeric:tabular-nums}.scroll{overflow-x:auto}
figure{margin:0;text-align:center}img{width:100%;height:auto;border-radius:14px;display:block;box-shadow:0 8px 24px #0006}figcaption{color:#a9c4cc;font-size:15px;margin-top:6px}.pair{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:22px;align-items:center;margin:24px 0}.three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin:24px 0}code{font-size:15px;background:#1d3a46;border-radius:5px;padding:0 5px;overflow-wrap:anywhere}
@media(max-width:700px){h2{font-size:31px;margin-top:52px}.pair{grid-template-columns:1fr}.pair .ph{max-width:340px;margin:auto}.three{grid-template-columns:1fr}.three .ph{max-width:340px;margin:auto}.num{font-size:14px}.num :is(th,td){padding:8px 5px}.num td:first-child{min-width:104px}.stack thead{display:none}.stack,.stack tbody{display:block}.stack tr{display:grid;gap:5px;padding:13px 14px;margin:10px 0;background:#173341;border-radius:12px}.stack td{display:grid;grid-template-columns:84px minmax(0,1fr);gap:10px;border:0;padding:0}.stack td::before{content:attr(data-l);color:#a9c4cc;font-weight:600}.stack td:first-child{font-size:19px;color:#ffd98a}}
</style></head><body><header><h1>ההיידרה</h1><p>התוכנית להרפתקה השלישית של Dragon Cards</p>${hero}</header><nav>${nav.map(([i,t])=>`<a href="#s${i}">${t}</a>`).join('')}</nav><main>${out}</main></body></html>
`);
