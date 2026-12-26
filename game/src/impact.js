// דרגות העוצמה של פגיעה. המקום היחיד שבו הן מוגדרות: הממשק, האפקטים והצלילים קוראים מכאן, וגם גרסה בתלת-ממד תקרא מכאן.
// upTo = עד איזה חלק מה-HP המלא של מי שנפגע, כולל. Critical Hit מעלה דרגה אחת, ומכה שמורידה ל-0 היא תמיד האחרונה.
// k גודל האפקט והחלקיקים, shake רעידת הלוח בפיקסלים, knock כמה הדמות נהדפת (חלק ממשבצת), wave כמה גלי הדף,
// stop עצירה ברגע הפגיעה, more זמן נוסף בסוף, count כמה זמן המספר סופר (אלפיות שנייה), vol עוצמת הצליל.
// weak = כפול מה כשהנזק ירד לחצי או נחסם חלקית. stop ועוד more הם כל מה שהפגיעה מוסיפה לתור, לכל היותר 300.
(function(){
const tiers=[
  { id:'light',  upTo:.08, k:.6,  shake:0,  knock:0,   wave:0, stop:0,   more:0,   count:140, vol:.55 },
  { id:'normal', upTo:.2,  k:1,   shake:0,  knock:0,   wave:0, stop:0,   more:0,   count:220, vol:.8 },
  { id:'strong', upTo:.35, k:1.4, shake:5,  knock:.16, wave:0, stop:0,   more:0,   count:300, vol:1 },
  { id:'crush',  upTo:Infinity, k:1.8, shake:12, knock:.32, wave:3, stop:100, more:120, count:340, vol:1.25 } ];
DC.impact={ tiers, weak:{ k:.65, vol:.65 },
  of(n,max,o={}){ if(o.kill) return tiers.at(-1); const i=tiers.findIndex(t=>n/max<=t.upTo+1e-9); return tiers[Math.min(tiers.length-1,i+(o.crit?1:0))]; } };
})();
