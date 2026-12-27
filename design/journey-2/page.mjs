// node page.mjs     בונה index.html (דף אחד) מ-PLAN.md. התמונות ב-img/ (קודם node shoot.mjs)
import fs from 'node:fs';
const inline=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code dir="ltr">$1</code>');
let out='', list='', table=0; const close=()=>{ if(list){ out+=`</${list}>`; list=''; } if(table){ out+='</table></div>'; table=0; } };
for(const l of fs.readFileSync(new URL('PLAN.md',import.meta.url),'utf8').split('\n')){
  let m;
  if(m=l.match(/^(#{1,3}) (.*)/)){ close(); out+=`<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`; }
  else if(m=l.match(/^!\[(.*)\]\((.*)\)$/)){ close(); out+=`<figure class="${/phone/.test(m[2])?'ph':'wide'}"><a href="${m[2]}" target="_blank"><img src="${m[2]}" alt="${m[1]}" loading="lazy"></a><figcaption>${m[1]}</figcaption></figure>`; }
  else if(l.startsWith('|')){ if(/^\|[-|]+\|$/.test(l)) continue; const c=l.slice(1,-1).split('|').map(x=>inline(x.trim())), tag=table?'td':'th'; if(!table){ close(); out+='<div class="tw"><table>'; table=1; } out+=`<tr>${c.map(x=>`<${tag}>${x}</${tag}>`).join('')}</tr>`; }
  else if(m=l.match(/^(-|\d+\.) (.*)/)){ const k=m[1]==='-'?'ul':'ol'; if(list!==k){ close(); out+=`<${k}>`; list=k; } out+=`<li>${inline(m[2])}</li>`; }
  else { close(); if(l.trim()) out+=`<p>${inline(l)}</p>`; } }
close();
fs.writeFileSync(new URL('index.html',import.meta.url),`<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><title>מסע 2: תוכנית</title><meta name="claude:search" content="Plan for journey 2 of Dragon Cards, a card battle game: six fights, new enemies, a three phase dragon boss, mockups, build order and open questions. Hebrew, dark purple and gold."><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{color-scheme:dark}body{margin:0;background:#15111f;color:#f4ecdb;font:17px/1.55 Assistant,Arial,sans-serif;padding:24px 16px 60px}main{max-width:1000px;margin:auto;min-width:0}
h1,h2,h3{font-family:'Frank Ruhl Libre',Georgia,serif;text-align:center;line-height:1.15}h1{font-size:44px;color:#e2b04f;margin:0 0 12px}h2{font-size:32px;margin:48px 0 14px;color:#e2b04f}h3{font-size:22px;margin:28px 0 10px}
.tw{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:15px;min-width:640px}th,td{border:1px solid #463c5c;padding:7px 9px;text-align:right;vertical-align:top}th{background:#2a2438}
figure{margin:18px auto;text-align:center}figure img{width:100%;border-radius:14px;border:1px solid #463c5c;display:block}figure.ph{max-width:390px}figcaption{color:#b8adc4;font-size:14px;margin-top:4px}code{font-size:14px;background:#2a2438;border-radius:5px;padding:0 4px;overflow-wrap:anywhere}
</style></head><body><main>${out}</main></body></html>
`);
