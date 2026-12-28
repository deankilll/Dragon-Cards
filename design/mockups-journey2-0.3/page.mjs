// node page.mjs    בונה את index.html מהתמונות שב-img. העיצוב של הדף מ-0.2
import fs from 'node:fs';
const here=new URL('.',import.meta.url).pathname, old=fs.readFileSync(here+'../mockups-journey2-0.2/page.mjs','utf8'), css=old.slice(old.indexOf('<style>')+7,old.indexOf('</style>'));
const shot=(k,t)=>`<div class="pair">${[['phone','טלפון',390,844],['desk','מחשב',1440,900]].map(([v,n,w,h])=>`<button class="s ${v}" aria-label="להגדיל: ${t}, ${n}"><img src="img/${k}-${v}.webp" width="${w}" height="${h}" loading="lazy" alt="${t}, ${n}"></button>`).join('')}</div>`;
const S=[
['f2','קרב 2: המארב',[['ambush','ה-Cleric מצטרף','נכנס עם HP מלא.']]],
['f3','קרב 3: המקדש',[['temple','ה-Cleric נשאר','בתוך מסך הניצחון.']]],
['f4','קרב 4: המנהרות',[['cube','ה-Rogue נכנס','ה-HP של ה-Fighter מעל ה-HP של הקובייה.'],['rogue','התור הראשון של ה-Rogue','חמש הפעולות בשורה אחת.'],['split','אחרי הפיצול','']]],
['f5','קרב 5: הקן',[['lair','ה-Wizard נכנס',''],['wizard','התור הראשון של ה-Wizard','']]],
['f6','קרב 6: Cinderwing',[['peek','הכניסה','לפני התור הראשון.'],['sit','שלב 1: על הקרקע','תופס 3 משבצות. Melee מכל משבצת צמודה.'],['dive','שלב 2: באוויר','3 המשבצות פנויות. מורידים אותו עם הכננות.'],['lean','שלב 3: זעם','מתרסק על 3 המשבצות. ה-Fighter נדחף משבצת אחת.']]]];
const T=[['1','מחנה ה-Kobolds','Fighter','Kobolds',''],['2','המארב','Fighter','2 Kobolds, ובסבב 3 עוד 2','Cleric מצטרף בסבב 3'],['3','המקדש','Fighter, Cleric','Cultist Fanatic, Animated Armor','Cleric נשאר במקדש'],['4','המנהרות','Fighter','Gelatinous Cube','Rogue מצטרף בסבב 3 ומחלץ. בחצי HP היא מתפצלת'],['5','הקן','Fighter','Wyrmling, Harpy','Wizard מצטרף בסבב 3'],['6','Cinderwing','3 מתוך 4','Cinderwing','קרקע, אוויר, זעם']];
fs.writeFileSync(here+'index.html',`<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><title>מסע 2: מוקאפים 0.3</title>
<meta name="claude:search" content="Dragon Cards מסע 2 מוקאפים 0.3: מארב, מקדש, Gelatinous Cube, הקן, Cinderwing בשלושה שלבים">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>${css}</style></head><body><main>
<h1>מסע 2: מוקאפים 0.3</h1><p>לחיצה מגדילה תמונה.</p>
<table><thead><tr><th>#</th><th>הקרב</th><th>מתחילים</th><th>מול</th><th>מה קורה</th></tr></thead><tbody>${T.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>
<nav>${S.map(([i,t])=>`<a href="#${i}">${t.split(': ').pop()}</a>`).join('')}</nav>
${S.map(([id,t,a])=>`<section id="${id}"><h2>${t}</h2>${a.map(([k,n,p])=>`<article><h3>${n}</h3>${p?`<p>${p}</p>`:''}${shot(k,n)}</article>`).join('')}</section>`).join('\n')}
</main><dialog aria-label="תמונה מוגדלת"><img alt=""></dialog>
<script>const d=document.querySelector('dialog'),g=d.firstElementChild;document.querySelectorAll('.s').forEach(b=>b.onclick=()=>{const i=b.firstElementChild;g.src=i.src;g.alt=i.alt;d.showModal()});d.onclick=()=>d.close()</script>
</body></html>`);
