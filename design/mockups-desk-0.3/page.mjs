// node page.mjs     בונה index.html מהתמונות שב-img, ו-live.html: אותו מוקאפ בקובץ אחד, שמגיב לעכבר
import fs from 'node:fs'; import { STATES, SIZES } from './states.mjs';
const rd=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
fs.writeFileSync(new URL('./live.html',import.meta.url),rd('mock.html').replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,f)=>`<style>${rd(f)}</style>`).replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>`<script>${rd(f).replace(/<\/script/g,'<\\/script')}</script>`));
const GR=[
 ['mine','התור שלי','HP ו-AC ליד כל דמות. לחיצה על קלף מסמנת מטרות, והאחוז עומד מעל הראש.',['turn','target','blocked','lockhover','hover','peek','wizard','down']],
 ['foe','תור היריב והטלות','הקלף של היריב נשאר בצד שמאל, וההטלה מופיעה על העץ מימין. הלוח גלוי כל הזמן.',['foe','react','hit','miss','crit']],
 ['side','יומן, תפריט וסוף','היומן והתפריט נפתחים בעמודה השמאלית, לא על הלוח.',['log','menu','win','lose']],
 ['duel','1 נגד 1','עשרה קלפים בשורה אחת. היד גדלה שמאלה, לפינה שאין בה חבר.',null,'1'],
 ['ogre','3 דמויות נגד Ogre','המשבצות המסומנות באדום הן המכה הבאה שלו.',null,'b']];
const im=(m,s,t,[w,h])=>`<figure><figcaption>${t}</figcaption><button class="im" aria-label="להגדיל: ${t}"><img src="img/${m}-${s}-${w}.webp" width="${w}" height="${h}" alt="${t}, ${w} על ${h}" loading="lazy"></button></figure>`;
const li=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const NOT=['אלה תמונות. מעבר עכבר עובד, אבל אי אפשר לשחק.','תנועה: הקובייה המתגלגלת, הקלף של היריב שנכנס, והמעבר בין תורות.','קלף של שטח (Fireball), בחירת משבצת ל-Move ו-Opportunity Attack. לא צוירו.','מסך נמוך מ-720 וטאבלט.','ארבע דמויות או יותר לצד אחד.','ב-1280 המשבצות והכתב הכי קטנים (13px). לא נבדק על מסך אמיתי.'];
const MINE=['פס ה-HP יושב ליד הרגליים, בתוך המשבצת של הדמות. בגלל זה הדמויות קטנות מעט מ-0.2.','כשיש דמות או עמוד ממש מעל המטרה, המטרה קטנה קצת והאחוז נכנס מעל הראש שלה.','סמל עם קו אדום = חסר עכשיו. מנעול = ה-Level עוד לא הגיע. במעבר עכבר כתוב המשפט המלא.','קלף Reaction ביד מקבל מסגרת סגולה ולא זהב, כי הוא לא לתור שלך.','ההטלה מחליפה לרגע את כפתור סיום התור.','ה-Reaction מחליף את היד, כדי שהלוח יישאר גלוי.','קוביית המקסימום של Critical Hit זהובה, כדי שיבינו מאיפה הנזק.','"להרים" הוא כפתור ירוק מעל היכולות, והמשבצת של החבר ירוקה עם ה-HP שיקום איתו.','במסך רחב הפינות נשארות קרובות ללוח ולא נצמדות לקצוות.'];
const html=`<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><title>מוקאפים למסך המחשב 0.3</title>
<meta name="claude:search" content="Dragon Cards: desktop battle screen mockups, version 0.3. Slightly tilted stone board on a wood table, HP and AC beside every figure, hit chance above the figure, cards that show what they are missing. States: my turn, targeting, enemy turn, dice hit, miss and crit, Reaction, log, menu, hand of ten, fallen ally, victory, defeat. Four sizes, 1280x720 to 2560x1080, and a live version that reacts to the mouse. Hebrew.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700;800&family=Frank+Ruhl+Libre:wght@800&display=swap">
<style>
:root{color-scheme:dark;--bg:#2b1a14;--pan:#1a1420;--line:#7a5a30;--ink:#f6ecd9;--gold:#e2b04f;--good:#4bd8b6;--h:'Frank Ruhl Libre',Georgia,serif}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:70px;scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.5 Assistant,Arial,sans-serif;overflow-x:clip}
header,section{padding:32px max(3vw,16px)}header>*,section>*{max-width:1560px;margin-inline:auto}section:nth-of-type(even){background:#38231a}
h1,h2{font:800 44px/1.08 var(--h);text-align:center;margin:0 auto 12px}h2{font-size:38px}h3{font:800 25px/1.2 var(--h);text-align:center;margin:32px auto 12px}
header p,section>p{text-align:center;max-width:760px;margin:0 auto 18px}
.hero{display:block}.pick{max-width:820px;margin:20px auto 0;padding:14px 20px;border-radius:14px;background:var(--pan);border:2px solid var(--gold);text-align:center}.pick b{display:block;font:800 26px/1.25 var(--h)}
nav{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;padding:10px 12px;background:var(--bg);border-block:1px solid var(--line)}
nav a,.try{display:inline-grid;place-items:center;min-height:46px;padding:0 18px;border-radius:12px;background:var(--pan);border:2px solid var(--line);color:var(--ink);font:700 18px Assistant,Arial,sans-serif;text-decoration:none;white-space:nowrap;cursor:pointer}nav .rec{border-color:var(--gold)}
.tr{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin-top:16px}.try{background:linear-gradient(#f3c768,#d0953a);color:#2a1a04;border-color:#84581d}
.pc,.fin{display:grid;grid-template-columns:1fr 1fr;gap:12px;max-width:940px;margin-top:8px}.pc div,.fin div{padding:12px 18px;border-radius:12px;background:var(--pan);border:1px solid var(--line)}.pc b{display:block}.pc .g b{color:var(--good)}.pc .b b{color:#ffb59b}
.fin{max-width:1240px}.fin h3{margin:4px 0 8px}ul{margin:0;padding-inline-start:20px}li{margin-block:5px}
.gr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 16px}
figure{margin:0}figcaption{text-align:center;font-weight:700;margin-bottom:6px}img{display:block;width:100%;height:auto;border-radius:10px;border:1px solid var(--line)}
.im{display:block;width:100%;padding:0;border:0;background:none;cursor:zoom-in}:is(a,button):focus-visible{outline:3px solid #8fb8ff;outline-offset:2px}
.sz{display:flex;justify-content:center;gap:8px}.sz button{min-height:46px;padding:0 18px;border-radius:12px;border:2px solid var(--line);background:var(--pan);color:var(--ink);font:700 17px Assistant,Arial,sans-serif;cursor:pointer}.sz [aria-pressed=true]{border-color:var(--gold);color:var(--gold)}
${SIZES.map(([w])=>`body:not([data-size='${w}']) .w${w}{display:none}`).join('')}.szb{position:sticky;top:0;z-index:5;background:var(--bg);border-block:1px solid var(--line);padding:8px 12px}.szb .sz{flex-wrap:wrap}.sz button{padding:0 14px}
dialog{width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#0b0910;overflow:auto}dialog img{width:auto;max-width:none;border:0;border-radius:0;margin:auto}dialog iframe{display:block;width:100%;height:100%;border:0}dialog .x{position:fixed;top:50%;right:6px;width:44px;height:44px;border-radius:50%;border:2px solid var(--gold);background:var(--pan);color:var(--ink);font-size:20px;z-index:2;cursor:pointer}
@media(max-width:800px){h1{font-size:34px}h2{font-size:30px}.gr,.pc,.fin{grid-template-columns:minmax(0,1fr)}nav a{padding:0 11px;font-size:16px}.szb .sz{flex-wrap:nowrap;gap:5px}.szb .sz button{flex:1;padding:0 2px;font-size:15px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body data-size="1440">
<header><h1>מסך המחשב, לוח בהטיה קלה</h1><p>כל המצבים, בארבעה גדלי מסך. לחיצה על תמונה פותחת אותה בגודל מלא.</p>
<button class="im hero" aria-label="להגדיל: בחירת מטרה"><img src="img/2-target-1920.webp" width="1920" height="1080" alt="2 נגד 2, בחירת מטרה"></button>
<div class="tr"><span>לנסות עם העכבר:</span>${[['2-target','בחירת מטרה'],['2-blocked','יד של 7'],['1-ten','יד של 10'],['b-target','נגד Ogre']].map(([h,t])=>`<button class="try" data-l="${h}">${t}</button>`).join('')}</div></header>
<nav>${GR.map(g=>`<a href="#${g[0]}">${g[1]}</a>`).join('')}<a href="#notes">מה לא נבדק</a></nav>
<div class="szb"><div class="sz" role="group" aria-label="גודל המסך">${SIZES.map(([w,h])=>`<button data-w="${w}" aria-pressed="${w===1440}"><bdi dir="ltr">${w}×${h}</bdi></button>`).join('')}</div></div>
${GR.map(([id,t,sub,l,m='2'])=>`<section id="${id}"><h2>${t}</h2><p>${sub}</p>${SIZES.map(z=>`<div class="gr w${z[0]}">${STATES.filter(x=>x[0]===m&&(!l||l.includes(x[1]))).map(x=>im(m,x[1],x[2],z)).join('')}</div>`).join('')}</section>`).join('\n')}
<section id="notes"><div class="fin"><div><h3>מה לא נבדק</h3>${li(NOT)}</div><div><h3>מה החלטתי לבד</h3>${li(MINE)}</div></div></section>
<dialog><button class="x" aria-label="סגירה">✕</button><div></div></dialog>
<script>{const d=document.querySelector('dialog'),g=d.querySelector('div'),open=e=>{g.replaceChildren(e);g.style.height=e.tagName==='IFRAME'?'100%':'';d.showModal();};
document.querySelectorAll('.im').forEach(b=>b.onclick=()=>{const i=new Image();i.src=b.querySelector('img').src;i.alt=b.querySelector('img').alt;i.onclick=()=>d.close();open(i);});
document.querySelectorAll('.try').forEach(b=>b.onclick=()=>{const f=document.createElement('iframe');f.src='live.html#'+b.dataset.l;f.title=b.textContent;open(f);});
d.querySelector('.x').onclick=()=>d.close();d.onclose=()=>g.replaceChildren();
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{const y=b.getBoundingClientRect().top;document.body.dataset.size=b.dataset.w;document.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.w===b.dataset.w));scrollBy({top:b.getBoundingClientRect().top-y,behavior:'instant'});});}</script>
</body></html>`;
fs.writeFileSync(new URL('./index.html',import.meta.url),html); console.log('index.html',html.length);
