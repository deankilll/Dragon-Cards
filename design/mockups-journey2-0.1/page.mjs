// node page.mjs    בונה את index.html מהתמונות שב-img
import fs from 'node:fs';
const here=new URL('.',import.meta.url).pathname;
const shot=(k,t)=>`<div class="pair">${[['phone','טלפון',390,844],['desk','מחשב',1440,900]].map(([v,n,w,h])=>`<button class="s ${v}" aria-label="להגדיל: ${t}, ${n}"><img src="img/${k}-${v}.webp" width="${w}" height="${h}" loading="lazy" alt="${t}, ${n}"></button>`).join('')}</div>`;
const one=([k,t,p])=>`<article><h3>${t}</h3>${p?`<p>${p}</p>`:''}${shot(k,t.replace(/ <.*/,''))}</article>`;
const sec=(id,t,a)=>`<section id="${id}"><h2>${t}</h2>${a.map(one).join('')}</section>`;
const S=[
['map','מפת המסע',[['mapb','ב: חתך בתוך ההר <span class="pick">מומלץ</span>','כל קרב הוא חדר בהר. עולים מלמטה עד הדרקון.'],['mapa','א: מפה על השולחן','דרך מנוקדת על קלף, והדרקון על ההר.']]],
['fight','קרב 1: מכלאת ה-Kobolds',[['fight1','הקרב','ADV אדום = ל-Kobold הזה יש חבר שצמוד אליך.'],['adv','לימוד ADV',''],['dis','לימוד DIS','']]],
['cage','הכלוב',[['cage','את מי לשחרר?',''],['join','הדמות מצטרפת','']]],
['arena','ארבע זירות',[['pen','המכלאה',''],['temple','המקדש',''],['tunnel','המנהרות',''],['lair','הקן','']]],
['boss','Cinderwing',[['air','באוויר','הוא מעל הרצפה, והצל נשאר על המשבצת שלו.'],['rage','זעם','החזה זוהר, והכנפיים רחוקות מהדמויות.']]]];
const nav=[['pickm','המלצה'],...S.map(([i,t])=>[i,t.split(':')[0]])];
fs.writeFileSync(here+'index.html',`<!DOCTYPE html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><title>מסע 2: מוקאפים 0.1</title>
<meta name="claude:search" content="Dragon Cards מסע 2 מוקאפים: שתי מפות, קרב 1, ADV ו-DIS, מסך הכלוב, ארבע זירות, Cinderwing">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
:root{--bg:#241510;--panel:#1a1420;--ink:#f4ecdb;--dim:#cbbca6;--gold:#e2b04f;--edge:#6b4a2c;color-scheme:dark}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.5 "Noto Sans Hebrew","Segoe UI",Arial,sans-serif;text-align:center}
main{max-width:1180px;margin:auto;padding:28px 16px 60px}h1,h2,h3{font-family:"Frank Ruhl Libre","Noto Serif Hebrew",Georgia,serif;line-height:1.15;text-wrap:balance;margin:0}h1{font-size:clamp(34px,6vw,54px);color:var(--gold)}h2{font-size:clamp(28px,4.4vw,40px);color:var(--gold)}h3{font-size:24px}p{margin:6px auto 0;max-width:60ch;color:var(--dim);text-wrap:balance}
nav{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:20px}nav a{min-height:44px;display:grid;place-items:center;padding:4px 16px;border-radius:12px;border:1px solid var(--edge);background:var(--panel);color:var(--ink);text-decoration:none}
section{margin-top:64px}article{margin-top:30px}.pick{display:inline-block;background:var(--gold);color:#241804;border-radius:99px;padding:3px 13px;font:700 15px/1.4 "Noto Sans Hebrew",Arial,sans-serif;vertical-align:middle}
.pair{display:grid;grid-template-columns:390fr 1350.4fr;gap:16px;margin-top:14px;align-items:start}.s{display:block;padding:0;border:0;background:none;cursor:zoom-in;min-width:0}.s img{display:block;width:100%;height:auto;border-radius:12px;box-shadow:0 0 0 1px var(--edge)}.s:focus-visible,nav a:focus-visible{outline:3px solid var(--gold);outline-offset:3px;border-radius:12px}
.box{max-width:760px;margin:20px auto 0;padding:20px 22px;background:var(--panel);border:1px solid var(--edge);border-radius:16px}.box p{color:var(--ink)}ol,ul{margin:0;padding:0;list-style-position:inside;display:grid;gap:12px}
dialog{border:0;padding:0;background:none;max-width:none;max-height:none;width:100vw;height:100dvh;overflow:auto}dialog[open]{display:grid;place-items:center}dialog::backdrop{background:#0c0706f2}dialog img{max-width:98vw;max-height:97dvh;width:auto;height:auto;cursor:zoom-out}
@media (max-width:700px){.pair{grid-template-columns:1fr}.s.phone{width:min(100%,330px);margin:auto}}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style></head><body><main>
<h1>מסע 2: מוקאפים 0.1</h1><p>המראה של 0.16.6, עם מה שחדש במסע 2. לחיצה מגדילה תמונה.</p>
<nav>${nav.map(([i,t])=>`<a href="#${i}">${t}</a>`).join('')}<a href="#ask">שאלות</a></nav>
<section id="pickm"><h2>ההמלצה: מפה ב</h2><div class="box"><p>רואים מיד מה עבר, איפה אני ומה מחכה. כל חדר כבר מציג את הזירה והיריבים שלו, והקרבות ממלאים את המסך גם בטלפון וגם במחשב. במפה א הדרקון מרשים יותר, אבל הקרבות עצמם קטנים.</p></div></section>
${S.map(a=>sec(...a)).join('\n')}
<section id="ask"><h2>שאלות אליך</h2><div class="box"><ol><li>איזו מפה, א או ב?</li><li>הכלובים בקרב 1: חוסמים כמו עמוד ונותנים Cover (כך צויר), או רק קישוט מחוץ ללוח?</li><li>ADV אדום על יריב: רק במסע 2, או בכל המשחק?</li></ol></div></section>
<section id="alone"><h2>החלטות שקיבלתי לבד</h2><div class="box"><ul>
<li>הלכתי לפי התוכנית שבקישור: 6 קרבות ו-Cinderwing. בענף claude/journey-2-plan יש תוכנית ישנה עם 7 קרבות.</li>
<li>ADV של יריב באדום, כי הוא נגדך. שלך נשאר ירוק.</li>
<li>בבועות הלימוד מצוירות שתי קוביות, והקובעת מודגשת.</li>
<li>Cleric היא הדוגמה במסך הכלוב ובקרבות אחריו.</li>
<li>כננת היא כפתור Action ליד ההתקפות.</li>
<li>העמודים בקן הם ביצים וסלעים.</li>
<li>ארבע הזירות צולמו עם אותן דמויות שלך, באותן משבצות, כדי שיהיה קל להשוות.</li>
<li>התנוחות "באוויר" ו"זעם" צוירו מחדש מהדרקון שאישרת.</li>
<li>HP, AC וקלפים בתמונות הם להמחשה, לא איזון.</li></ul></div></section>
</main><dialog aria-label="תמונה מוגדלת"><img alt=""></dialog>
<script>const d=document.querySelector('dialog'),g=d.firstElementChild;document.querySelectorAll('.s').forEach(b=>b.onclick=()=>{const i=b.firstElementChild;g.src=i.src;g.alt=i.alt;d.showModal()});d.onclick=()=>d.close()</script>
</body></html>`);
