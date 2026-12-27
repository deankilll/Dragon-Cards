// בחירת זירה: איזה סידור עמודים, או אקראי. 1 נגד 1 (duel) ו-2 נגד 2 (duo), כל אחד זוכר לבד. המסע לא קורא מכאן.
// הסידורים עצמם רק ב-DC.rules.layouts של כל מצב, והשמות ב-strings.js
(function(){
const KEY='dragon-cards-arena', T=DC.str.arena, D=m=>m==='duo'?DC.duo:DC, layouts=m=>D(m).rules.layouts, id=l=>l.join();
// נשמר הסידור עצמו ולא המספר שלו. סידור שכבר לא קיים = אקראי
let got={}; try{ got=JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(e){}
const index=m=>layouts(m).findIndex(l=>id(l)===got[m]);
function set(m,i){ got[m]=i<0?null:id(layouts(m)[i]); try{ localStorage.setItem(KEY,JSON.stringify(got)); }catch(e){} }
// אקראי: undefined, ואז המנוע מגריל בדיוק כמו קודם
const pillars=m=>layouts(m)[index(m)]?.slice();
const map=(m,l)=>{ const { W,H,N }=D(m).engine, n=N||W*H; return `<span class="amap" style="--c:${W};--r:${H}" aria-hidden="true">${Array.from({length:n},(_,p)=>`<i class="${l?.includes(p)?'p':''}"></i>`).join('')}${l?'':`<b>${DC.icon('d20')}</b>`}</span>`; };
const html=m=>{ const at=index(m), one=(i,l,n)=>`<button data-a="${i}" aria-pressed="${i===at}" aria-label="${T.label(n)}">${map(m,l)}<b>${n}</b></button>`; return `<div class="arenas" role="group" aria-label="${T.title}"><h3>${T.title}</h3><div>${one(-1,null,T.any)}${layouts(m).map((l,i)=>one(i,l,T.names[m][i])).join('')}</div></div>`; };
const bind=(m,box)=>box.querySelectorAll('.arenas button').forEach(b=>b.onclick=()=>{ set(m,+b.dataset.a); box.querySelectorAll('.arenas button').forEach(x=>x.setAttribute('aria-pressed',x===b)); });
DC.arena={ html, bind, pillars, index, set };
})();
