// בונה קובץ אחד עצמאי: node build.mjs  ->  dragon-cards-<גרסה>.html. ובשורש הריפו, בשביל GitHub Pages: index.html זהה, ו-sw.js עם הגרסה
import fs from 'node:fs'; import { ORDER } from './sim.mjs';
const r=f=>fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'), v=/version:'([^']+)'/.exec(r('registry.js'))[1];
const js=[...ORDER,'data/duo.js','duo-ai.js','data/monsters.js','journey.js','journey2.js','strings.js','icons.js','arena.js','figures.js','journey2-art.js','dragon-art.js','cues.js','impact.js','fx.js','sound.js','guide.js','journey-ui.js','journey2-ui.js','desk.js','dragon-ui.js','duo-ui.js','site.js','drag.js','ui.js'].map(r).join('\n').replaceAll('</script','<\\/script');
const out=r('page.html').replaceAll('%V%',v).replace('%CSS%',()=>r('fonts.css')+r('look.css')+r('ui.css')+r('duo.css')+r('desk.css')+r('journey2.css')+r('dragon.css')).replace('%JS%',()=>js);
const name=`dragon-cards-${v}.html`; fs.writeFileSync(new URL('./'+name,import.meta.url),out); console.log(name,(out.length/1024|0)+'KB');
fs.writeFileSync(new URL('../index.html',import.meta.url),out); fs.writeFileSync(new URL('../sw.js',import.meta.url),r('sw.js').replaceAll('%V%',v));
