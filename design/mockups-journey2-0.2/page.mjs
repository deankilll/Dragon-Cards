// node page.mjs    בונה את index.html מהתמונות שב-img
import fs from 'node:fs';
const here=new URL('.',import.meta.url).pathname;
const shot=(k,t)=>`<div class="pair">${[['phone','טלפון',390,844],['desk','מחשב',1440,900]].map(([v,n,w,h])=>`<button class="s ${v}" aria-label="להגדיל: ${t}, ${n}"><img src="img/${k}-${v}.webp" width="${w}" height="${h}" loading="lazy" alt="${t}, ${n}"></button>`).join('')}</div>`;
const one=([k,t,p])=>`<article><h3>${t}</h3>${p?`<p>${p}</p>`:''}${shot(k,t.replace(/ <.*/,''))}</article>`;
const sec=(id,t,a)=>`<section id="${id}"><h2>${t}</h2>${a.map(one).join('')}</section>`;
const S=[
['map','המפה',[['map','חתך בתוך ההר','חדר 1 בלי כלובים. חדר 4 במסגרת אדומה, עם הסימן "מיני בוס".']]],
['camp','קרב 1: מחנה ה-Kobolds',[['fight1','הקרב','חביות במקום הכלובים. ADV אדום = ל-Kobold הזה יש חבר שצמוד אליך.']]],
['ambush','קרב 2: המארב',[['ambush','ה-Cleric מצטרף','ארבעה Kobolds מסביב, והמשבצת שממנה נכנסים זוהרת.'],['cleric','התור הראשון שלו','מופיע פעם אחת. בניסיון חוזר לא.']]],
['cube','קרב 4: המנהרות',[['cube','בלועה, וה-Rogue נכנס','ה-HP של מי שבפנים מוצג מעל ה-HP של הקובייה.'],['split','אחרי הפיצול','']]],
['lair','קרב 5: הקן',[['wizard','ה-Wizard מצטרף','']]],
['dragon','קרב 6: Cinderwing',[['pick','בוחרים 3 מתוך 4',''],['loom','הפתיחה','מהשורה המוזהבת פוגעים בו ב-Melee. כל 30 המשבצות פנויות.'],['air','באוויר','אין שורה מוזהבת, כי הוא רחוק מ-Melee. הכננות תמיד במשבצת ריקה.'],['rage','הזעם','רק הדרקון מול שלוש הדמויות.']]]];
const nav=[...S.map(([i,t])=>[i,t.split(': ').pop()]),['fit','מה צפוף']];
const T=[['1','מחנה ה-Kobolds','Fighter','Kobolds','לומדים ADV ו-DIS'],['2','המארב','Fighter','2 Kobolds, ובסבב 3 עוד 2','Cleric מצטרף בסבב 3'],['3','המקדש','Fighter, Cleric','Cultist Fanatic, Animated Armor','Save מול AC גבוה'],['4','המנהרות','Fighter, Cleric','Gelatinous Cube','Rogue מצטרף. בחצי HP היא מתפצלת'],['5','הקן','Fighter, Rogue','Wyrmling, Harpy','Wizard מצטרף'],['6','Cinderwing','3 מתוך 4','Cinderwing','עף, ואז זעם']];
fs.writeFileSync(here+'index.html',`<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><title>מסע 2: מוקאפים 0.2</title>
<meta name="claude:search" content="Dragon Cards מסע 2 מוקאפים 0.2: מפה, מארב, Gelatinous Cube, הקן, Cinderwing">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{--bg:#241510;--panel:#1a1420;--ink:#f4ecdb;--dim:#cbbca6;--gold:#e2b04f;--edge:#6b4a2c;color-scheme:dark}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.5 "Noto Sans Hebrew","Segoe UI",Arial,sans-serif;text-align:center}
main{max-width:1180px;margin:auto;padding:28px 16px 60px}h1,h2,h3{font-family:"Frank Ruhl Libre","Noto Serif Hebrew",Georgia,serif;line-height:1.15;text-wrap:balance;margin:0}h1{font-size:clamp(34px,6vw,54px);color:var(--gold)}h2{font-size:clamp(28px,4.4vw,40px);color:var(--gold)}h3{font-size:24px}p{margin:6px auto 0;max-width:60ch;color:var(--dim);text-wrap:balance}
nav{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:20px}nav a{min-height:44px;display:grid;place-items:center;padding:4px 16px;border-radius:12px;border:1px solid var(--edge);background:var(--panel);color:var(--ink);text-decoration:none}
section{margin-top:64px}article{margin-top:30px}.pick{display:inline-block;background:var(--gold);color:#241804;border-radius:99px;padding:3px 13px;font:700 15px/1.4 "Noto Sans Hebrew",Arial,sans-serif;vertical-align:middle}
.pair{display:grid;grid-template-columns:390fr 1350.4fr;gap:16px;margin-top:14px;align-items:start}.s{display:block;padding:0;border:0;background:none;cursor:zoom-in;min-width:0}.s img{display:block;width:100%;height:auto;border-radius:12px;box-shadow:0 0 0 1px var(--edge)}.s:focus-visible,nav a:focus-visible{outline:3px solid var(--gold);outline-offset:3px;border-radius:12px}
table{width:100%;max-width:980px;margin:28px auto 0;border-collapse:collapse;background:var(--panel);border-radius:16px;overflow:hidden}th,td{padding:12px 14px;border-bottom:1px solid var(--edge)}th{color:var(--gold)}tr:last-child td{border:0}.box{max-width:760px;margin:20px auto 0;padding:20px 22px;background:var(--panel);border:1px solid var(--edge);border-radius:16px}.box p{color:var(--ink)}ol,ul{margin:0;padding:0;list-style-position:inside;display:grid;gap:12px}
dialog{border:0;padding:0;background:none;max-width:none;max-height:none;width:100vw;height:100dvh;overflow:auto}dialog[open]{display:grid;place-items:center}dialog::backdrop{background:#0c0706f2}dialog img{max-width:98vw;max-height:97dvh;width:auto;height:auto;cursor:zoom-out}
@media (max-width:700px){table,tbody,tr,td{display:block}tbody{counter-reset:n}td:nth-child(2)::before{counter-increment:n;content:counter(n) ". "}thead{display:none}tr{padding:12px 14px;border-bottom:1px solid var(--edge)}tr:last-child{border:0}td{border:0;padding:1px 0}td:empty{display:none}td:nth-child(1){display:none}td:nth-child(2){font-weight:700;color:var(--gold);font-size:21px}td:nth-child(4)::before{content:"מול "}td:last-child{color:var(--dim)}.pair{grid-template-columns:1fr}.s.phone{width:min(100%,330px);margin:auto}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body><main>
<h1>מסע 2: מוקאפים 0.2</h1><p>המראה של 0.16.6, עם מה שחדש במסע 2. לחיצה מגדילה תמונה.</p>
<table><thead><tr><th>#</th><th>הקרב</th><th>אנחנו</th><th>מול</th><th>מה קורה</th></tr></thead><tbody>${T.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>
<nav>${nav.map(([i,t])=>`<a href="#${i}">${t}</a>`).join('')}<a href="#ask">שאלות</a></nav>
${S.map(a=>sec(...a)).join('\n')}
<section id="fit"><h2>מה היה צפוף</h2><div class="box"><ul>
<li>הדרקון: אין מקום גם לו וגם לשורת התורות. הפתרון: שורת התורות הפכה לשלוש תמונות קטנות בצד. המשבצות לא קטנו.</li>
<li>Stamina ו-Spell Slots בקרב הדרקון: רק מספר וסימן אחד, בלי השם. שאר השורה קצת יותר נמוכה.</li>
<li>6 דמויות במארב: למעלה רואים רק פנים וקו HP. המספרים על הלוח.</li>
<li>Rogue: חמש פעולות תופסות שתי שורות, ולכן הקלפים שלו קטנים יותר. ההצעה: להעביר את Fast Hands לשורה הראשונה.</li>
<li>במחשב, בקרב הדרקון, הלוח יורד מעט והקלפים ביד שוכבים לרוחב. קלף שנוגעים בו ייפתח בגודל מלא.</li></ul></div></section>
<section id="ask"><h2>שאלות אליך</h2><div class="box"><ol><li>ה-Rogue אומר: "באתי רק בשביל הזהב. טוב, כמעט רק." מאושר?</li><li>Melee בדרקון רק מהשורה העליונה. מאושר?</li><li>את מי הקובייה בולעת: תמיד את Cleric, או את מי שהכי קרוב?</li><li>באיזה סבב מצטרפים Rogue ו-Wizard? ההצעה: סבב 3, כמו Cleric.</li></ol></div></section>
<section id="alone"><h2>החלטות שקיבלתי לבד</h2><div class="box"><ul>
<li>הצטרפות: משבצת זוהרת בקצה הלוח ובועת דיבור. התור הראשון של המצטרף מתחיל מיד.</li>
<li>המשפט של Wizard התקצר, כדי שייכנס בשתי שורות.</li>
<li>הבועה של Cleric מלמדת את Healing Word.</li>
<li>הקובייה תופסת 2×2 משבצות, ומתפצלת לשתי קוביות של משבצת אחת.</li>
<li>המפה לא מגלה מי יצטרף.</li>
<li>בבחירה לפני הדרקון אפשר לוותר גם על Fighter.</li>
<li>בטלפון ה-HP של הדרקון על המסגרת העליונה. במחשב הוא בפינה, כמו כל יריב.</li>
<li>ADV על יריב עבר לפינת המשבצת כשיש הרבה דמויות, כדי לא לכסות HP.</li>
<li>HP, AC, רמות וקלפים בתמונות הם להמחשה, לא איזון.</li></ul></div></section>
</main><dialog aria-label="תמונה מוגדלת"><img alt=""></dialog>
<script>const d=document.querySelector('dialog'),g=d.firstElementChild;document.querySelectorAll('.s').forEach(b=>b.onclick=()=>{const i=b.firstElementChild;g.src=i.src;g.alt=i.alt;d.showModal()});d.onclick=()=>d.close()</script>
</body></html>`);
