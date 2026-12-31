// המהלכים. מחובר לאירועים של המשחק, ובוחר מהלך לפי סוג הפעולה וסוג הנזק. לא מכיר שמות של קלפים.
class Acts{
 constructor(st){ this.st=st; this.how={}; }
 reset(){ this.how={}; }
 // האירוע move אומר איך זזים. בלי אירוע (המשך משחק, סנכרון): ישר למקום
 travel(U,p){ const h=this.how[U.w]; delete this.how[U.w]; const sp=Math.max(.05,DC.speed); if(h==='walk'||h==='dash'||h==='march') this.st.to(U,p,'walk',.24*sp); else if(h==='push'||h==='pull') this.st.to(U,p,'slide',.26*sp); else if(h==='leap') this.st.to(U,p,'leap',.36*sp); else this.st.snap(U,p); if(U.rig.lieTo===0) for(const X of this.st.units) if(X!==U&&!X.way) this.st.face(X); }
 async before(e){ if(e.t==='move') this.how[e.w]=e.how; }
}
DC.d3.before=(e,list,i)=>DC.d3.acts?.before(e,list,i);
