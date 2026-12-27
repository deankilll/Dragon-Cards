// node page.mjs     בונה index.html מהתמונות שב-img (אחרי shoot.mjs והמרה ל-webp)
import fs from 'node:fs';
const ST=[['1','1','1 נגד 1, התור שלי'],['1','2','1 נגד 1, בחירת מטרה'],['1','3','1 נגד 1, יד של 7 קלפים'],['2','1','2 נגד 2, התור שלי'],['2','2','2 נגד 2, בחירת מטרה'],['2','3','2 נגד 2, יד של 7 קלפים'],['j','2','מסע, קרב 1']];
const O=[
 { id:'a', n:'א', t:'השולחן', p:'הלוח מונח על שולחן עץ, והדמויות עומדות עליו. היד, היכולות וכפתור סיום התור נמצאים בקצה השולחן, מולך.', good:'הכי מרגיש כמו משחק שולחן.', bad:'המשבצות הרחוקות קטנות יותר, ועמוד יכול להסתיר רגליים של דמות.' },
 { id:'b', n:'ב', t:'לוח השחקן', rec:1, p:'הלוח תופס את כל גובה המסך. כל מה שלוחצים עליו נמצא על משטח אחד לידו: משאבים, יכולות, קלפים וסיום תור.', good:'הקלפים הכי גדולים. עם 4 קלפים רואים עליהם גם את הטקסט, בלי ללחוץ. הלוח באותו כיוון כמו בטלפון.', bad:'פחות הרגשה של שולחן. עם 7 קלפים הטקסט נעלם והם קטנים יותר.' },
 { id:'c', n:'ג', t:'הזירה', p:'הלוח שוכב לרוחב כל המסך: הצד שלך מימין והיריבים משמאל. ה-HP צמוד לדמות, והשאר בפס אחד למטה.', good:'הלוח הכי גדול, ואין פאנלים בצדדים.', bad:'הלוח מסובב לעומת הטלפון. כששתי דמויות עומדות אחת מעל השנייה, הן מסתירות זו את זו.' } ];
const im=(o,[m,s,t],w)=>`<figure><figcaption>${t}</figcaption><button class="im" aria-label="להגדיל: ${o.t}, ${t}"><img src="img/${o.id}-${m}${s}-${w}.webp" width="${w}" height="${w===1440?900:1080}" alt="כיוון ${o.n}, ${t}, ${w}" loading="lazy"></button></figure>`;
const html=`<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><title>מוקאפים למסך המחשב</title>
<meta name="claude:search" content="Dragon Cards: three different mockup directions for the desktop battle screen (table, player mat, arena), shown as pictures at 1440x900 and 1920x1080 for 1v1, 2v2 and journey. Compare and pick one. Hebrew, dark wood and gold, card game UI.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700;800&family=Frank+Ruhl+Libre:wght@800&display=swap">
<style>
:root{color-scheme:dark;--bg:#17131f;--pan:#241d31;--line:#43385a;--ink:#f4ecdb;--gold:#e2b04f;--good:#3fd0ae;--h:'Frank Ruhl Libre',Georgia,serif}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:76px;scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.5 Assistant,Arial,sans-serif;overflow-x:clip}
header,section{padding:36px max(4vw,16px)}header>*,section>*{max-width:1500px;margin-inline:auto}
h1,h2{font:800 44px/1.08 var(--h);text-align:center;margin:0 0 14px}h2{font-size:38px}h3{font:800 24px/1.2 var(--h);text-align:center;margin:34px auto 14px}
header p,section>p{text-align:center;max-width:720px;margin:0 auto}
nav{position:sticky;top:0;z-index:5;display:flex;justify-content:center;gap:8px;padding:10px 12px;background:var(--bg);border-block:1px solid var(--line)}
nav a{display:grid;place-items:center;min-height:46px;padding:0 18px;border-radius:12px;background:var(--pan);border:2px solid var(--line);color:var(--ink);font-weight:700;text-decoration:none;white-space:nowrap}nav .rec{border-color:var(--gold)}
.pick{display:grid;gap:4px;max-width:720px;margin:24px auto 0;padding:16px 20px;border-radius:14px;background:#3a2f18;border:2px solid var(--gold);text-align:center}.pick b{font:800 26px/1.2 var(--h)}
section:nth-of-type(even){background:#1f1929}
.pc{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:940px;margin-top:18px}.pc div{padding:12px 16px;border-radius:12px;background:var(--pan);border:1px solid var(--line)}.pc b{display:block}.pc .g b{color:var(--good)}.pc .b b{color:#ffb59b}
.gr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 16px}.gr figure:last-child:nth-child(odd){grid-column:1/-1;width:calc(50% - 8px);margin:auto}
figure{margin:0}figcaption{text-align:center;font-weight:700;margin-bottom:7px}img{display:block;width:100%;height:auto;border-radius:10px;border:1px solid var(--line)}
.im{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}:is(a,button):focus-visible{outline:3px solid #8fb8ff;outline-offset:2px}
dialog{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#0b0910f5;overflow:auto}dialog img{width:auto;max-width:none;border:0;border-radius:0;margin:auto;min-width:100%}dialog button{position:fixed;top:12px;left:12px;width:48px;height:48px;border-radius:12px;border:2px solid var(--line);background:var(--pan);color:var(--ink);font-size:22px;z-index:2}
@media(max-width:800px){h1{font-size:34px}h2{font-size:30px}.gr,.pc{grid-template-columns:minmax(0,1fr)}.gr figure:last-child:nth-child(odd){width:100%}nav a{padding:0 12px;font-size:16px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body>
<header><h1>איך ייראה המסך במחשב</h1><p>שלושה כיוונים שונים, אותם קרבות בכולם. לחיצה על תמונה פותחת אותה בגודל מלא. במוקאפים שום דבר לא לחיץ.</p>
<div class="pick"><b>ההמלצה: ב, לוח השחקן</b><span>הלוח והדמויות גדולים, וכל מה שלוחצים עליו נמצא באזור אחד. הוא עובד אותו דבר ב-1 נגד 1, במסע וב-2 נגד 2.</span></div></header>
<nav>${O.map(o=>`<a href="#${o.id}"${o.rec?' class="rec"':''}>${o.n}. ${o.t}</a>`).join('')}</nav>
${O.map(o=>`<section id="${o.id}"><h2>${o.n}. ${o.t}</h2><p>${o.p}</p><div class="pc"><div class="g"><b>היתרון</b>${o.good}</div><div class="b"><b>החיסרון</b>${o.bad}</div></div>${[1440,1920].map(w=>`<h3 dir="ltr">${w===1440?'1440×900':'1920×1080'}</h3><div class="gr">${ST.map(s=>im(o,s,w)).join('')}</div>`).join('')}</section>`).join('\n')}
<dialog><button aria-label="סגירה">✕</button><img alt=""></dialog>
<script>const d=document.querySelector('dialog'),g=d.querySelector('img');document.querySelectorAll('.im').forEach(b=>b.onclick=()=>{const i=b.querySelector('img');g.src=i.src;g.alt=i.alt;d.showModal();});d.onclick=()=>d.close();</script>
</body></html>`;
fs.writeFileSync(new URL('./index.html',import.meta.url),html); console.log('index.html',html.length);
