// Playwright לבדיקות של המשחק. תזכורת סיום התור כבויה (כמו שחקן שכיבה אותה), כי הבדיקות לוחצות על "סיום תור" גם כשנשאר מה לעשות.
// הבדיקה של התזכורת עצמה (endtest.mjs) ושל האתר (sitetest.mjs) לא עוברות מכאן.
import { createRequire } from 'node:module';
// לא נוגעים ב-localStorage מתוך addInitScript: קריאה כזאת לפני שהדף נטען גורמת ב-Chromium לאובדן של מה שנשמר לפני reload. לכן רק מחליפים את התשובה למפתח הזה.
const pw=createRequire('/opt/node22/lib/node_modules/')('playwright'), quiet=()=>{ const K='dragon-cards-save-ends', get=Storage.prototype.getItem; Storage.prototype.getItem=function(k){ const v=get.call(this,k); return k===K&&v===null?'off':v; }; };
export const chromium={ async launch(o){ const b=await pw.chromium.launch(o), make=b.newContext.bind(b); b.newContext=async o=>{ const c=await make(o); await c.addInitScript(quiet); return c; }; b.newPage=async o=>(await b.newContext(o)).newPage(); return b; } };
