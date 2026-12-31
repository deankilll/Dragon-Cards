// שער בין הממשק לתלת-ממד. נטען לפני fx.js ו-sound.js, כדי שבקרב בתלת-ממד אפשר יהיה לקרוא לכל אחד מהם בנפרד: האפקטים של הלוח הרגיל לא מצוירים, והצליל יוצא ברגע הפגיעה.
// כשהלוח בתלת-ממד כבוי (DC.d3.on), הכול עובר בדיוק כמו במשחק הרגיל.
(function(){
const ears=[], tell=DC.cues.tell, hear=DC.cues.hear, none=()=>{};
DC.d3={ on:false, ears, build:none, sync:none, paint:none, off:none, flush:none, before:null, tell:null, pay:ms=>ms };
DC.cues.hear=f=>{ ears.push(f); hear(f); };
DC.cues.tell=(t,e,v)=>DC.d3.on&&DC.d3.tell?DC.d3.tell(t,e,v):tell(t,e,v);
})();
