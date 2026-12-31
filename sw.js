// Dragon Cards 0.23.1: עובד בלי רשת. נבנה מ-game/src/sw.js עם node build.mjs, לא עורכים את העותק שבשורש
// הדף: קודם מהרשת, כדי שגרסה חדשה תופיע מיד. אין רשת, או שאין תשובה מלאה תוך 3 שניות: מהמכשיר, וההורדה ממשיכה ברקע לפעם הבאה
const VERSION='dragon-cards-0.23.1', PAGE='./index.html', WAIT=3000, GIVEUP=120000;
const CORE=[PAGE,'./manifest.webmanifest','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
const ROOT=new URL('./',location.href).pathname, FILES=CORE.slice(1).map(f=>new URL(f,location.href).pathname);
const html=t=>new Response(t,{ headers:{ 'Content-Type':'text/html; charset=utf-8' } });
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE.map(f=>new Request(f,{ cache:'reload' })))).then(()=>self.skipWaiting())));
// רק cache ישן של המשחק הזה נמחק. שאר האפליקציות באותו דומיין שומרות את שלהן
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('dragon-cards-')&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// תשובה שהיא לא המשחק (שגיאה, דף כניסה של Wi-Fi) לא נשמרת ולא מוצגת
async function load(){ const stop=new AbortController(), id=setTimeout(()=>stop.abort(),GIVEUP);
  try{ const r=await fetch(PAGE,{ cache:'no-cache', signal:stop.signal }), t=await r.text(); if(!r.ok||!t.includes('<title>Dragon Cards')) throw Error('not the game');
    try{ await (await caches.open(VERSION)).put(PAGE,html(t)); }catch(e){} return html(t); } finally{ clearTimeout(id); } }
async function page(net){ const r=await Promise.race([net.catch(()=>null),new Promise(f=>setTimeout(f,WAIT))]); return r||(await (await caches.open(VERSION)).match(PAGE))||net; }
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
  if(u.pathname===ROOT||u.pathname===ROOT+'index.html'){ const net=load(); e.waitUntil(net.catch(()=>{})); e.respondWith(page(net)); }
  else if(FILES.includes(u.pathname)) e.respondWith(caches.open(VERSION).then(c=>c.match(u.pathname)).then(r=>r||fetch(e.request))); });
