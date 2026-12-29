// האייקונים של האתר, מציור הדרקון של המשחק (journey2-art.js): node icon.mjs, אחרי node build.mjs
import fs from 'node:fs'; import { createRequire } from 'node:module'; const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
const b=await chromium.launch(), p=await b.newPage({ viewport:{ width:512, height:512 } }); await p.goto(new URL('../index.html',import.meta.url).href);
for(const [f,s] of [['apple-touch-icon',180],['icon-192',192],['icon-512',512]]){ await p.setViewportSize({ width:s, height:s });
  await p.evaluate(()=>{ document.body.innerHTML=`<div style="position:fixed;inset:0;display:grid;place-items:center;background:radial-gradient(circle at 50% 42%,#8a5230,#4a2a1c 60%,#2a1812)"><div class="ic" style="width:74vw;height:74vw;display:grid;place-items:center">${DC.j2art.dragon()}</div></div><style>.ic svg{width:100%;height:100%;display:block}</style>`; });
  await p.screenshot({ path:new URL(`../${f}.png`,import.meta.url).pathname }); } await b.close();
