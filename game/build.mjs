// בונה קובץ אחד עצמאי: node build.mjs  ->  dragon-cards-<גרסה>.html
import fs from 'node:fs'; import { ORDER } from './sim.mjs';
const r=f=>fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'), v=/version:'([^']+)'/.exec(r('registry.js'))[1];
const js=[...ORDER,'data/duo.js','duo-ai.js','data/monsters.js','journey.js','strings.js','icons.js','arena.js','figures.js','cues.js','impact.js','fx.js','sound.js','guide.js','journey-ui.js','desk.js','duo-ui.js','ui.js'].map(r).join('\n').replaceAll('</script','<\\/script');
const out=r('page.html').replaceAll('%V%',v).replace('%CSS%',()=>r('fonts.css')+r('look.css')+r('ui.css')+r('duo.css')+r('desk.css')).replace('%JS%',()=>js);
const name=`dragon-cards-${v}.html`; fs.writeFileSync(new URL('./'+name,import.meta.url),out); console.log(name,(out.length/1024|0)+'KB');
