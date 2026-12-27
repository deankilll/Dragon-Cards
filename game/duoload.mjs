// טוען את המשחק עם סט 2 נגד 2, לכלים ולבדיקות. בלי מסך
import fs from 'node:fs'; import vm from 'node:vm'; import { ORDER } from './sim.mjs';
export const FILES=[...ORDER,'data/duo.js','duo-ai.js'];
for(const f of FILES) vm.runInThisContext(fs.readFileSync(new URL('./src/'+f,import.meta.url),'utf8'),{filename:f});
export const DC=globalThis.DC, D=DC.duo;
export const CLASSES=['fighter','wizard','rogue','cleric'], TEAMS=CLASSES.flatMap((a,i)=>CLASSES.slice(i+1).map(b=>[a,b]));
