// האתר: העברת ההתקדמות בין כתובות (קוד טקסט), ורישום ה-service worker (sw.js). בלי קשר למשחק עצמו
(function(){
const PRE='dragon-cards-', keys=()=>Object.keys(localStorage).filter(k=>k.startsWith(PRE));
const all=()=>Object.fromEntries(keys().map(k=>[k,localStorage.getItem(k)]));
// סכום ביקורת: קוד שנחתך או השתנה בדרך לא מתקבל
const sum=s=>{ let h=2166136261; for(let i=0;i<s.length;i++) h=Math.imul(h^s.charCodeAt(i),16777619); return (h>>>0).toString(36); };
// null = אין מה להעתיק
function code(){ let data; try{ data=all(); }catch(e){ return null; } if(!Object.keys(data).length) return null;
  const u=new TextEncoder().encode(JSON.stringify({ v:DC.version, data })); let s=''; for(const b of u) s+=String.fromCharCode(b); s=btoa(s); return `DC1.${sum(s)}.${s}`; }
// קוד -> {v,data}, או {bad:'code'|'new'}. לא נוגע בשמירה. new = מגרסה שהמשחק הזה עוד לא מכיר
function read(t){ try{ const m=/^DC1\.([0-9a-z]+)\.([A-Za-z0-9+/=]+)$/.exec(t.replace(/[\s\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'')); if(!m||sum(m[2])!==m[1]) return { bad:'code' };
  const x=JSON.parse(new TextDecoder('utf-8',{ fatal:true }).decode(Uint8Array.from(atob(m[2]),c=>c.charCodeAt(0)))), l=Object.entries(x.data); if(!l.length||!l.every(([k,v])=>k.startsWith(PRE)&&typeof v==='string')) return { bad:'code' };
  return DC.saves.includes(x.v)?{ v:x.v, data:x.data }:{ bad:'new' }; }catch(e){ return { bad:'code' }; } }
// מחליף הכול או כלום: אם אין מקום, מה שהיה חוזר
function put(data){ let old; const set=d=>{ keys().forEach(k=>localStorage.removeItem(k)); for(const k in d) localStorage.setItem(k,d[k]); }; try{ old=all(); set(data); return true; }catch(e){ try{ if(old) set(old); }catch(e){} return false; } }
async function copy(t){ try{ await navigator.clipboard.writeText(t); return true; }catch(e){ return false; } }
DC.site={ code, read, put, copy };
// רק באתר עצמו: לא בקובץ מקומי ולא בקישור של Claude
if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude\.ai|claudeusercontent/.test(location.hostname)) addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
