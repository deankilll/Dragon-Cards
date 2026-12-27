// node page.mjs     בונה index.html מהתמונות שב-img, ו-live.html: אותו מוקאפ בקובץ אחד, שמגיב לעכבר
import fs from 'node:fs'; import { STATES } from './states.mjs';
const rd=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
fs.writeFileSync(new URL('./live.html',import.meta.url),rd('mock.html').replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>`<style>${rd(f)}</style>`).replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>`<script>${rd(f).replace(/<\/script/g,'<\\/script')}</script>`));
const NM={ 1:'התור שלי', 2:'בחירת מטרה', 3:'יד של 7 קלפים', 4:'קלף מוגדל במעבר עכבר', 5:'היד של החבר מוגדלת', 6:'התור של ה-Wizard' }, BT=[['1','1 נגד 1'],['2','2 נגד 2'],['b','3 דמויות נגד Ogre']];
const O=[
 { id:'t', t:'הטיה קלה', rec:1, p:'הלוח נוטה 15 מעלות, והדמויות עומדות זקופות עליו. השורה הרחוקה קצת קטנה מהקרובה.', good:'נראה כמו לוח שמונח על השולחן מולך, והדמויות עומדות ולא מודבקות.', bad:'המשבצות בשורה הרחוקה קטנות ב-10 עד 15 אחוז מאלה של הלוח השטוח.' },
 { id:'f', t:'לוח שטוח', p:'מבט ישר מלמעלה. כל המשבצות באותו גודל.', good:'המשבצות הכי גדולות, ואף דמות לא עולה על משבצת אחרת.', bad:'פחות עומק. הדמויות נראות מונחות על רשת.' } ];
const im=(o,m,s,w)=>`<figure><figcaption>${NM[s]}</figcaption><button class="im" aria-label="להגדיל: ${o.t}, ${NM[s]}"><img src="img/${o.id}-${m}${s}-${w}.webp" width="${w}" height="${w===1440?900:1080}" alt="${o.t}, ${NM[s]}, ${w}" loading="lazy"></button></figure>`;
const li=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const html=`<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><title>מוקאפים למסך המחשב 0.2</title>
<meta name="claude:search" content="Dragon Cards: desktop battle screen mockups, version 0.2. One tabletop layout with the board in the centre, portraits in the corners and a fanned hand, in two versions: flat board and slightly tilted board. Pictures at 1440x900 and 1920x1080, plus a live version that reacts to the mouse. Hebrew, wood, gold and stained-glass cards.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700;800&family=Frank+Ruhl+Libre:wght@800&display=swap">
<style>
:root{color-scheme:dark;--bg:#2b1a14;--pan:#1a1420;--line:#7a5a30;--ink:#f6ecd9;--gold:#e2b04f;--good:#4bd8b6;--h:'Frank Ruhl Libre',Georgia,serif}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:76px;scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.5 Assistant,Arial,sans-serif;overflow-x:clip}
header,section{padding:32px max(3vw,16px)}header>*,section>*{max-width:1560px;margin-inline:auto}section:nth-of-type(even){background:#38231a}
h1,h2{font:800 44px/1.08 var(--h);text-align:center;margin:0 auto 12px}h2{font-size:38px}h3{font:800 25px/1.2 var(--h);text-align:center;margin:32px auto 12px}
header p,section>p{text-align:center;max-width:760px;margin:0 auto 18px}
.hero{display:block}.pick{max-width:820px;margin:20px auto 0;padding:14px 20px;border-radius:14px;background:var(--pan);border:2px solid var(--gold);text-align:center}.pick b{display:block;font:800 26px/1.25 var(--h)}
nav{position:sticky;top:0;z-index:5;display:flex;justify-content:center;gap:8px;padding:10px 12px;background:var(--bg);border-block:1px solid var(--line)}
nav a,.try{display:inline-grid;place-items:center;min-height:46px;padding:0 18px;border-radius:12px;background:var(--pan);border:2px solid var(--line);color:var(--ink);font:700 18px Assistant,Arial,sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer}nav .rec{border-color:var(--gold)}
.tr{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin-top:16px}.try{background:linear-gradient(#f3c768,#d0953a);color:#2a1a04;border-color:#84581d}
.pc,.fin{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:940px;margin-top:8px}.pc div,.fin div{padding:12px 18px;border-radius:12px;background:var(--pan);border:1px solid var(--line)}.pc b{display:block}.pc .g b{color:var(--good)}.pc .b b{color:#ffb59b}
.fin{max-width:1240px}.fin h3{margin:4px 0 8px}ul{margin:0;padding-inline-start:20px}li{margin-block:5px}
.gr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 16px}
figure{margin:0}figcaption{text-align:center;font-weight:700;margin-bottom:6px}img{display:block;width:100%;height:auto;border-radius:10px;border:1px solid var(--line)}
.im{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}:is(a,button):focus-visible{outline:3px solid #8fb8ff;outline-offset:2px}
.sz{display:flex;justify-content:center;gap:8px}.sz button{min-height:46px;padding:0 18px;border-radius:12px;border:2px solid var(--line);background:var(--pan);color:var(--ink);font:700 17px Assistant,Arial,sans-serif;cursor:pointer}.sz [aria-pressed=true]{border-color:var(--gold);color:var(--gold)}
body:not(.big) .w1920,body.big .w1440{display:none}
dialog{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#0b0910;overflow:auto}dialog img{width:auto;max-width:none;border:0;border-radius:0;margin:auto}dialog iframe{display:block;width:100%;height:100%;border:0}dialog .x{position:fixed;top:50%;right:6px;width:44px;height:44px;border-radius:50%;border:2px solid var(--gold);background:var(--pan);color:var(--ink);font-size:20px;z-index:2;cursor:pointer}
@media(max-width:800px){h1{font-size:34px}h2{font-size:30px}.gr,.pc,.fin{grid-template-columns:minmax(0,1fr)}nav a{padding:0 11px;font-size:16px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body>
<header><h1>מסך המחשב: לוח במרכז השולחן</h1><p>סידור אחד בשתי גרסאות: לוח שטוח ולוח בהטיה קלה. לחיצה על תמונה פותחת אותה בגודל מלא.</p>
<button class="im hero" aria-label="להגדיל: הגרסה המומלצת"><img src="img/t-22-1920.webp" width="1920" height="1080" alt="הגרסה המומלצת: הטיה קלה, 2 נגד 2, בחירת מטרה"></button>
<div class="pick"><b>ההמלצה: הטיה קלה</b>היא מרגישה כמו לוח על שולחן, וההטיה קטנה מספיק כדי שדמויות לא יסתירו זו את זו.</div></header>
<nav>${O.map(o=>`<a href="#${o.id}"${o.rec?' class="rec"':''}>${o.t}</a>`).join('')}<a href="#notes">מה לא נבדק</a></nav>
${O.map(o=>`<section id="${o.id}"><h2>${o.t}</h2><p>${o.p}</p><div class="pc"><div class="g"><b>היתרון</b>${o.good}</div><div class="b"><b>החיסרון</b>${o.bad}</div></div>
<div class="tr"><span>לנסות עם העכבר:</span>${[['1-3','1 נגד 1'],['2-3','2 נגד 2'],['2-2','בחירת מטרה'],['b-3','נגד Ogre']].map(([h,t])=>`<button class="try" data-l="${o.id}-${h}">${t}</button>`).join('')}</div>
<h3>גודל המסך</h3><div class="sz"><button data-w="1440" aria-pressed="true"><bdi dir="ltr">1440×900</bdi></button><button data-w="1920" aria-pressed="false"><bdi dir="ltr">1920×1080</bdi></button></div>
${BT.map(([m,t])=>`<h3>${t}</h3>${[1440,1920].map(w=>`<div class="gr w${w}">${STATES.filter(x=>x[0]===m).map(x=>im(o,m,x[1],w)).join('')}</div>`).join('')}`).join('')}</section>`).join('\n')}
<section id="notes"><div class="fin"><div><h3>מה לא נבדק</h3>${li(['אלה מוקאפים. מעבר עכבר עובד, אבל אי אפשר לשחק.','מסכים אחרים: מחשב קטן (<bdi dir="ltr">1366×768</bdi>), מסך רחב מאוד וטאבלט.','יד של 8 עד 10 קלפים, אצלי ואצל החבר.','קוביות, אפקטים, יומן פתוח, תפריט פתוח וחלון Reaction. עוד לא צוירו.','תור היריב, ודמות שנפלה.','המשחק עוד לא תומך ב-3 דמויות נגד בוס. התמונה מראה רק איך זה ייראה, וה-HP של ה-Ogre לא מאוזן ל-3.'])}</div>
<div><h3>מה החלטתי לבד</h3>${li(['ב-1 נגד 1 היריב למעלה משמאל ואני למטה מימין. בפינות הריקות יש נר וקובייה, לקישוט בלבד.','כשהתור עובר לחבר, הפינה שלו גדלה והיד שלו עוברת למרכז. היד שלי קטנה.','גובה כל דמות הוא כגובה המשבצת שלה. זה מה שמונע הסתרה ואת הכובע החתוך. גם ה-Ogre: הוא רחב יותר, לא גבוה יותר.','בבחירת מטרה: נגיעה ביריב משחקת את הקלף, בלי כפתור "לשחק".','HP של יריבים אדום, ושלי ירוק.','ה-Ogre מראה "מתכונן: Smash" במקום מספר קלפים, כי אין לו יד.','קלף מוגדל והיד המוגדלת של החבר מכסים חלק מהלוח, רק כל עוד העכבר עליהם.','הוספתי שתי תמונות שלא ביקשת: היד של החבר מוגדלת, והתור של ה-Wizard.'])}</div></div></section>
<dialog><button class="x" aria-label="סגירה">✕</button><div></div></dialog>
<script>{const d=document.querySelector('dialog'),g=d.querySelector('div'),open=e=>{g.replaceChildren(e);g.style.height=e.tagName==='IFRAME'?'100%':'';d.showModal();};
document.querySelectorAll('.im').forEach(b=>b.onclick=()=>{const i=new Image();i.src=b.querySelector('img').src;i.alt=b.querySelector('img').alt;i.onclick=()=>d.close();open(i);});
document.querySelectorAll('.try').forEach(b=>b.onclick=()=>{const f=document.createElement('iframe');f.src='live.html#'+b.dataset.l;f.title=b.textContent;open(f);});
d.querySelector('.x').onclick=()=>d.close();d.onclose=()=>g.replaceChildren();
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const y=b.getBoundingClientRect().top;document.body.classList.toggle('big',b.dataset.w==='1920');document.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.w===b.dataset.w));scrollBy({top:b.getBoundingClientRect().top-y,behavior:'instant'});});}</script>
</body></html>`;
fs.writeFileSync(new URL('./index.html',import.meta.url),html); console.log('index.html',html.length);
