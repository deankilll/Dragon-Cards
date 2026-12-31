// בונה קובץ אחד עצמאי: node build.mjs  ->  dragon-cards-<גרסה>.html. ובשורש הריפו, בשביל GitHub Pages: index.html זהה, ו-sw.js עם הגרסה
import fs from 'node:fs'; import { ORDER } from './sim.mjs';
const r=f=>fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'), v=/version:'([^']+)'/.exec(r('registry.js'))[1];
const list=[...ORDER,'data/duo.js','duo-ai.js','data/monsters.js','journey.js','journey2.js','strings.js','icons.js','arena.js','figures.js','journey2-art.js','dragon-art.js','cues.js','impact.js','fx.js','sound.js','guide.js','journey-ui.js','journey2-ui.js','desk.js','dragon-ui.js','duo-ui.js','site.js','drag.js','ui.js'], join=l=>l.join('\n').replaceAll('</script','<\\/script');
// node build.mjs 3d  ->  dragon-cards-3d-<גרסה>.html: הניסיון בתלת-ממד (src/3d). לא נוגע ב-index.html, ב-sw.js ובקובץ הרגיל
if(process.argv[2]==='3d'){ const { patch, FILES }=await import('./src/3d/hooks.mjs'), q=f=>patch(f,r(f)), three=r('3d/three.js'), d3=`/*! three.js 0.188.0\n${r('3d/three-LICENSE.txt')}*/\n${three}\n(function(){\n${FILES.map(f=>r('3d/'+f)).join('\n')}\n})();`;
  const js=join(list.flatMap(f=>f==='ui.js'?[d3,q(f)]:f==='fx.js'?[r('3d/gate.js'),q(f)]:[q(f)])), out=q('page.html').replaceAll('%V%',v).replace('%CSS%',()=>['fonts.css','look.css','ui.css','duo.css','desk.css','journey2.css','dragon.css','3d/d3.css'].map(r).join('')).replace('%JS%',()=>js), name=`dragon-cards-3d-${v}.html`;
  fs.writeFileSync(new URL('./'+name,import.meta.url),out); console.log(name,(out.length/1024|0)+'KB'); process.exit(); }
const js=join(list.map(r));
const out=r('page.html').replaceAll('%V%',v).replace('%CSS%',()=>r('fonts.css')+r('look.css')+r('ui.css')+r('duo.css')+r('desk.css')+r('journey2.css')+r('dragon.css')).replace('%JS%',()=>js);
const name=`dragon-cards-${v}.html`; fs.writeFileSync(new URL('./'+name,import.meta.url),out); console.log(name,(out.length/1024|0)+'KB');
fs.writeFileSync(new URL('../index.html',import.meta.url),out); fs.writeFileSync(new URL('../sw.js',import.meta.url),r('sw.js').replaceAll('%V%',v));
