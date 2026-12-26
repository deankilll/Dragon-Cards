// node mk.mjs '{"ac":16,...}' — מחזיר את רשימת ה-sets של אותה נקודה בחיפוש
import fs from 'node:fs'; const src=fs.readFileSync(new URL('./search.mjs',import.meta.url),'utf8');
const a=src.indexOf('export const DICE'), b=src.indexOf('const space='); const f=new Function(src.slice(a,b).replace('export ','')+'return sets;')();
console.log(f(JSON.parse(process.argv[2])).join(';'));
