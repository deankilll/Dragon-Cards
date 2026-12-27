// node page.mjs     בונה index.html מהתמונות שב-img (אחרי node shoot.mjs, ואז המרה ל-webp)
import fs from 'node:fs';
const SC=['התור שלי','בחירת מטרה','לחש שטח, חבר בפנים','חבר נפל','היד של החבר'];
const O=[
 { id:'a', n:'א', t:'שורת התורות', rec:1, p:'ארבע הדמויות בשורה אחת למעלה, לפי סדר התורות, עם HP ו-AC. הלוח, החלונית והיד נשארים כמו במשחק היום.', good:'מבט אחד למעלה עונה על הכול: מי עכשיו, מי הבא, וכמה HP נשאר לכל אחד.', bad:'הצוותים מעורבבים בשורה. רק הפס מתחת לדמות אומר מי שלי (ירוק) ומי יריב (אדום).' },
 { id:'b', n:'ב', t:'צוות מול צוות', p:'היריבים למעלה ושתי הדמויות שלי למטה, כלשוניות. לחיצה על לשונית פותחת את היד שלה. סדר התורות הוא מספר ליד כל דמות.', good:'הכי ברור מי נגד מי. בבחירת מטרה שני היריבים זה ליד זה, ובלחש שטח יש רשימה של כל מי שייפגע.', bad:'הלוח הכי קטן בטלפון, וצריך לקרוא מספרים כדי להבין את סדר התורות.' },
 { id:'c', n:'ג', t:'הכול על הלוח', p:'לוח גדול, HP ו-AC מתחת לכל דמות, וסדר התורות בעמודה בצד. בוחרים מטרה או חבר בלחיצה אחת על הלוח.', good:'הדמויות הכי גדולות, והכי פחות לחיצות.', bad:'קלפים חופפים כבר עם 4 ביד, המשבצות צרות יותר, ולא רואים את ה-HP המלא.' }];
const im=(o,s,k,alt)=>`<button class="im" aria-label="להגדיל: ${alt}"><img src="img/${o}${s}-${k}.webp" ${k==='phone'?'width="780" height="1688"':'width="2560" height="1600"'} alt="${alt}" loading="${o==='a'&&k==='phone'?'eager':'lazy'}"></button>`;
const row=(o,k)=>`<div class="${k}">${SC.map((s,i)=>`<figure><figcaption>${s}</figcaption>${im(o.id,i+1,k,`אפשרות ${o.n}, ${s}, ${k==='phone'?390:1280}`)}</figure>`).join('')}</div>`;
const html=`<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><title>מוקאפים ל-2 נגד 2</title>
<meta name="claude:search" content="Dragon Cards: three mockup options for the 2 vs 2 battle screen, each shown as pictures at phone (390) and desktop (1280) size, plus a team selection screen. Compare the options and pick one. Hebrew, dark purple and gold, card game UI.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700;800&family=Frank+Ruhl+Libre:wght@800&display=swap">
<style>
:root{color-scheme:dark;--bg:#17131f;--pan:#241d31;--line:#43385a;--ink:#f4ecdb;--dim:#cbbfdc;--gold:#e2b04f;--good:#3fd0ae;--h:'Frank Ruhl Libre',Georgia,serif}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:76px;scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.5 Assistant,Arial,sans-serif;overflow-x:clip}
header,section{padding:36px max(4vw,16px)}header>*,section>*{max-width:1400px;margin-inline:auto}
h1,h2{font:800 44px/1.05 var(--h);text-align:center;margin:0 0 14px}h2{font-size:36px}h3{font:800 23px/1.2 var(--h);text-align:center;margin:36px auto 14px}
header p{text-align:center;max-width:680px;margin:0 auto}
nav{position:sticky;top:0;z-index:5;display:flex;justify-content:center;gap:8px;padding:10px 12px;background:var(--bg);border-block:1px solid var(--line)}
nav a{display:grid;place-items:center;min-height:46px;padding:0 16px;border-radius:12px;background:var(--pan);border:2px solid var(--line);color:var(--ink);font-weight:700;text-decoration:none;white-space:nowrap}.im{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}dialog{width:100vw;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#0d0a14;overflow:auto}dialog img{margin:auto;border:0;border-radius:0;max-width:none}dialog button{position:fixed;top:10px;left:10px;width:50px;height:50px;border-radius:12px;border:2px solid var(--gold);background:#3a2f18;color:var(--ink);font:800 22px Assistant,Arial}nav a.rec{border-color:var(--gold);background:#3a2f18}
:is(a,button):focus-visible{outline:3px solid #8fb8ff;outline-offset:2px}
.pick{display:grid;gap:4px;max-width:680px;margin:24px auto 0;padding:16px 20px;border-radius:14px;background:#3a2f18;border:2px solid var(--gold);text-align:center}.pick b{font:800 25px/1.2 var(--h)}
section:nth-of-type(even){background:#1f1929}section>p{text-align:center;max-width:720px}
.pc{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:900px;margin-top:18px}.pc div{padding:12px 16px;border-radius:12px;background:var(--pan);border:1px solid var(--line)}.pc b{display:block}.pc .g b{color:var(--good)}.pc .b b{color:#ffb59b}
figure{margin:0}figcaption{text-align:center;font-weight:700;margin-bottom:7px}img{display:block;width:100%;height:auto;border-radius:12px;border:1px solid var(--line)}
.phone{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}.desk{display:grid;grid-template-columns:1fr 1fr;gap:20px 16px}.desk figure:last-child:nth-child(odd){grid-column:1/-1;width:calc(50% - 8px);margin:auto}
.team{display:grid;grid-template-columns:minmax(0,300px) minmax(0,1fr);gap:20px;align-items:start;max-width:1200px;margin-top:22px}
@media(max-width:1000px){.phone{grid-auto-flow:column;grid-template-columns:none;grid-auto-columns:min(78vw,340px);overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:10px}.phone figure{scroll-snap-align:center}}
@media(max-width:700px){h1{font-size:36px}h2{font-size:30px}.desk,.pc,.team{grid-template-columns:minmax(0,1fr)}.desk figure:last-child:nth-child(odd){width:100%}nav{gap:6px;padding:8px}nav a{padding:0 9px;font-size:16px}}.swipe{display:none}@media(max-width:1000px){.swipe{display:block;margin:-8px 0 10px;font-size:16px;color:var(--dim)}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body>
<header><h1>2 נגד 2: איך ייראה המסך</h1><p>שלוש אפשרויות, אותו קרב בכולן: Fighter ו-Wizard שלי מול Rogue ו-Cleric. לחיצה על תמונה פותחת אותה בגודל מלא.</p>
<div class="pick"><b>ההמלצה: א, שורת התורות</b><span>רק בה סדר התורות, ה-HP וה-AC של כולם נמצאים במקום אחד, והשאר נשאר כמו שאתה כבר מכיר.</span></div></header>
<nav>${O.map(o=>`<a href="#${o.id}" ${o.rec?'class="rec"':''}>אפשרות ${o.n}</a>`).join('')}<a href="#team">צוות</a></nav>
${O.map(o=>`<section id="${o.id}"><h2>${o.n}. ${o.t}</h2><p>${o.p}</p><div class="pc"><div class="g"><b>היתרון</b>${o.good}</div><div class="b"><b>החיסרון</b>${o.bad}</div></div><h3>טלפון, 390</h3><p class="swipe">מחליקים הצידה לעוד מצבים</p>${row(o,'phone')}<h3>מחשב, 1280</h3>${row(o,'desk')}</section>`).join('\n')}
<section id="team"><h2>בחירת צוות</h2><p>במסך הפתיחה, מתאים לכל אחת מהאפשרויות. בוחרים שתי דמויות, ואת היריבים בוחרים או מגרילים.</p><div class="team"><figure><figcaption>טלפון, 390</figcaption>${im('team',1,'phone','בחירת צוות, 390')}</figure><figure><figcaption>מחשב, 1280</figcaption>${im('team',1,'desk','בחירת צוות, 1280')}</figure></div></section>
<dialog><button aria-label="סגירה">✕</button><img alt=""></dialog>
<script>{const d=document.querySelector('dialog'),i=d.querySelector('img');for(const b of document.querySelectorAll('.im'))b.onclick=()=>{const m=b.firstElementChild;i.src=m.src;i.alt=m.alt;i.style.width=m.getAttribute('width')/2+'px';d.showModal();d.scrollTop=0};d.onclick=()=>d.close()}</script>
</body></html>`;
fs.writeFileSync('index.html',html);
