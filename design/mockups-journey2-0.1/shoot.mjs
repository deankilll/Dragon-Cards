// node shoot.mjs [mapa,mapb,...] [phone,desk]    מצלם לתיקייה img. המשחק עצמו נקרא מהענף claude/one-look-0165 ולא מועתק לכאן
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; const { chromium }=createRequire('/opt/node22/lib/node_modules/')('playwright');
const here=new URL('.',import.meta.url).pathname, REF=process.env.REF||'5cd0c0f', tmp=fs.mkdtempSync(path.join(os.tmpdir(),'j2-')), G=path.join(tmp,'game.html'); fs.writeFileSync(G,execFileSync('git',['show',`${REF}:game/dragon-cards-0.16.6.html`],{ cwd:here, maxBuffer:1<<28 }));
const all='mapa,mapb,fight1,adv,dis,cage,join,pen,temple,tunnel,lair,air,rage', [,,s=all,v='phone,desk']=process.argv, b=await chromium.launch(), rd=f=>fs.readFileSync(here+f,'utf8'); fs.mkdirSync(here+'img',{recursive:true});
for(const n of v.split(',')) await Promise.all((s==='all'?all:s).split(',').map(async k=>{ const w=n==='phone'?390:1440, c=await b.newContext({ viewport:{ width:w, height:w<900?844:900 }, deviceScaleFactor:2, isMobile:w<900, hasTouch:w<900, reducedMotion:'reduce' }), p=await c.newPage(); p.on('pageerror',e=>console.log(k,n,e.message.slice(0,300)));
  await p.goto('file://'+G); await p.addStyleTag({ content:rd('mock.css') }); await p.addScriptTag({ content:rd('art.js') }); await p.addScriptTag({ content:rd('mock.js') }); try{ await p.evaluate(k=>MOCK(k),k); }catch(e){ console.log(k,n,e.message.slice(0,400)); } await p.screenshot({ path:`${tmp}/${k}-${n}.png` }); await c.close(); }));
await b.close(); console.log(tmp);
execFileSync('python3',['-I','-c',`import sys,glob,os
from PIL import Image
for f in glob.glob(sys.argv[1]+'/*.png'): Image.open(f).convert('RGB').save(sys.argv[2]+'/'+os.path.basename(f)[:-4]+'.webp',quality=86,method=5)`,tmp,here+'img']);
