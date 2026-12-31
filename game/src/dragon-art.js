// הציורים של Cinderwing בקרב הדרקון: הכניסה, ארבע התנוחות, הקן והכננת. ציור מקורי שלנו, מהמוקאפים המאושרים (design/mockups-journey2-0.3/dragon.js).
// (0,0) = אמצע הלוח, קצה המסך העליון. בטלפון יחידה = פיקסל, במחשב יחידה = --z. ‏y = תחתית השורה העליונה של הלוח. מי מציב ומזיז: dragon-ui.js
(function(){
const L='#0c0d14', R='#b32630', RL='#cf3b3c', D='#741520', W='#8a1a26', WD='#5a0f1c', O='#f0903f', H='#efe2c4', HD='#bfa77e', Y='#ffd21f', T='#fff6df';
const P=(l,w=3.4)=>l.map(([c,d])=>`<path d="${d}" fill="${c}" stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
const F=(c,d,o=1)=>`<path d="${d}" fill="${c}" opacity="${o}"/>`;
const both=s=>`<g>${s}</g><g transform="scale(-1 1)">${s}</g>`;
const at=(x,y,k,s,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
// קו עבה שנהיה דק, מנקודה לנקודה (עצם, זרוע, זנב)
const taper=(c,x0,y0,x1,y1,x2,y2,a,b,w=3.4)=>{ const n=12, l=[], r=[]; for(let i=0;i<=n;i++){ const t=i/n, u=1-t, x=u*u*x0+2*u*t*x1+t*t*x2, y=u*u*y0+2*u*t*y1+t*t*y2, dx=2*u*(x1-x0)+2*t*(x2-x1), dy=2*u*(y1-y0)+2*t*(y2-y1), d=Math.hypot(dx,dy)||1, s=(a+(b-a)*t)/2; l.push(`${(x-dy/d*s).toFixed(1)} ${(y+dx/d*s).toFixed(1)}`); r.unshift(`${(x+dy/d*s).toFixed(1)} ${(y-dx/d*s).toFixed(1)}`); } return P([[c,`M${l.concat(r).join('L')}Z`]],w); };
// כנף ימין. S = כתף, K = פרק, T = קצה, a,b = קצות האצבעות, B = איפה הקרום מתחבר לגוף. th = עובי הזרוע, tears = קרעים
const wing=({ S,K,T:tp,a,b,B,th=20,tears=0 })=>{ const q=(p,r,k,d)=>`${(p[0]+r[0])/2+(K[0]-(p[0]+r[0])/2)*k} ${(p[1]+r[1])/2+(K[1]-(p[1]+r[1])/2)*k+(d||0)}`, top=`${K[0]+(tp[0]-K[0])*.55} ${Math.min(K[1],tp[1])-4}`;
  const mem=`M${S}L${K}Q${top} ${tp}Q${q(tp,a,.32)} ${a}Q${q(a,b,.3)} ${b}Q${q(b,B,.26)} ${B}Z`;
  const fold=(p,n)=>`M${K}L${p}L${p[0]+(n[0]-p[0])*.24} ${p[1]+(n[1]-p[1])*.24-((Math.abs(n[0]-p[0])*.06))}Z`;
  const f=(p,w)=>taper(R,K[0],K[1],(K[0]+p[0])/2+(p[0]-K[0])*.08,(K[1]+p[1])/2-Math.abs(p[0]-K[0])*.05,p[0],p[1],w,2.4,2.8);
  return P([[W,mem]],4)+[fold(tp,a),fold(a,b),fold(b,B)].map(d=>F(WD,d,.75)).join('')+(tears?tears.map(d=>P([['#1a0a0c',d]],2.4)).join(''):'')
   +f(b,th*.42)+f(a,th*.46)+taper(R,K[0],K[1],K[0]+(tp[0]-K[0])*.55,Math.min(K[1],tp[1])-4,tp[0],tp[1],th*.55,2.6,3)
   +taper(R,S[0],S[1],S[0]+(K[0]-S[0])*.2,S[1]+(K[1]-S[1])*.72,K[0],K[1],th*1.5,th*.75)+P([[H,`M${K[0]-th*.36} ${K[1]+2}l${-th*.12} ${-th*.95} ${th*.8} ${th*.8}Z`]],2.8); };
// כף עם טפרים, מלפנים. (0,0) = מרכז הקשתית
const foot=(()=>{ const toe=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})">${P([[H,'M-7 6C-7 18 -4 26 1 33C6 25 8 17 7 6Z'],[R,'M-10 -10C-12 6 -8 13 0 13C8 13 12 6 10 -10Z']],2.8)}${F(RL,'M-5 -6C-6 2 -4 6 -1 7L-1 -6Z',.8)}</g>`; return toe(-22,2,16)+toe(22,2,-16)+toe(0,5,0)+P([[R,'M-26 -4C-24 -20 24 -20 26 -4C20 2 10 0 0 2C-10 0 -20 2 -26 -4Z']],0)+`<path d="M-30 -4C-26 -22 26 -22 30 -4" fill="none" stroke="${L}" stroke-width="2.8"/>`; })();
// כף פתוחה שנשלחת קדימה אל השחקן: ארבעה טפרים ארוכים מסביב לכרית
const talon=(()=>{ const f=(x,y,r,k)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${P([[H,'M-9 14C-9 32 -3 46 7 56C11 42 12 28 9 14Z'],[R,'M-12 -14C-15 4 -13 20 0 21C13 20 15 4 12 -14Z']],2.8)}${F(HD,'M2 20C6 32 7 42 7 53C10 42 11 30 8 18Z',.8)}${F(RL,'M-7 -8C-9 4 -7 12 -2 14L-2 -8Z',.8)}</g>`; return f(-29,-4,42,.88)+f(29,-6,-46,.88)+f(-13,8,13,1.06)+f(14,8,-14,1.06)+P([[R,'M-34 -8C-30 -36 30 -36 34 -8C32 14 14 20 0 20C-14 20 -32 14 -34 -8Z'],[D,'M-15 2C-13 -10 13 -10 15 2C12 12 -12 12 -15 2Z']],2.8)+F(D,'M-25 -12a6 5 0 1 0 12 0a6 5 0 1 0 -12 0ZM-6 -20a6 5 0 1 0 12 0a6 5 0 1 0 -12 0ZM13 -12a6 5 0 1 0 12 0a6 5 0 1 0 -12 0Z'); })();
const eye=(d,w=2.6)=>P([[Y,d]],w);
// שלושת הראשים מאותו גולגולת ומאותן עיניים. HEADS סגור (כניסה ושלב 1), HEADV צולל, HEADR בזעם
const SKULL=P([[R,'M-20 -34L0 -42L20 -34L36 -10L33 8L42 28C40 42 26 46 16 40L0 44L-16 40C-26 46 -40 42 -42 28L-33 8L-36 -10Z']],3.2)+F(RL,'M-8 -34L8 -34L13 6L20 24L0 30L-20 24L-13 6Z',.85)+F(D,'M-3 -38L3 -38L5 10L-5 10Z',.55);
const FACE=both(F(L,'M13 24C16 17 27 17 29 25C25 31 16 31 13 24Z')+eye('M30 -8L10 1L14 8L27 5Z')+`<path d="M20 -3l1 8" stroke="#300" stroke-width="3"/>`+P([[D,'M36 -14L6 -3L8 3L34 -5Z']],2.2));
const HEADS=both(P([[H,'M18 -24C36 -32 56 -48 84 -46C106 -44 114 -26 110 -10C98 -26 82 -28 68 -20C56 -13 48 -4 34 6Z'],[H,'M38 8L62 10L42 22Z']],2.8)+F(HD,'M110 -10C98 -26 82 -28 68 -20C56 -13 48 -4 34 6L31 0C48 -14 62 -28 82 -30C98 -30 108 -20 110 -10Z',.75))
 +P([[D,'M-35 26C-35 46 -22 60 0 62C22 60 35 46 35 26Z']],2.8)+F(WD,'M-20 50C-10 55 10 55 20 50L16 57L-16 57Z',.8)+SKULL+both(P([[T,'M35 38l-5 17 -8 -14zM19 40l-3 11 -7 -10z']],2.4))+FACE;
// ראש צולל: חוטם גדול וקרוב, מצח קטן ורחוק, קרניים לאחור, הלסת נפתחת
const HEADV=both(P([[H,'M14 -24C32 -34 48 -48 58 -74C70 -46 60 -18 34 -4Z'],[H,'M30 -4C46 -8 58 -18 66 -32C68 -10 56 8 34 12Z']],2.8)+F(HD,'M58 -74C70 -46 60 -18 34 -4L30 -10C52 -24 58 -46 58 -74Z',.75))
 +P([[D,'M-34 26C-36 52 -24 72 0 76C24 72 36 52 34 26Z'],['#2a070c','M-28 26C-28 48 -18 60 0 62C18 60 28 48 28 26Z'],['#d9534a','M-13 58C-12 44 12 44 13 58C8 61 -8 61 -13 58Z']],2.8)
 +P([[T,'M-24 62l3 -17 8 13zM24 62l-3 -17 -8 13zM-10 65l4 -11 5 11zM10 65l-4 -11 -5 11z']],2.2)
 +SKULL+both(P([[T,'M34 38l-4 22 -9 -18zM17 40l-3 13 -7 -12z']],2.4))+FACE;
// ראש בזעם: הפה פתוח עד הסוף, אש בין השיניים, קרניים קדימה
const flame='M-19 66C-27 48 -17 40 -20 24C-12 32 -10 36 -8 40C-7 28 -1 24 0 12C5 24 9 30 9 40C13 36 16 30 19 24C18 42 28 48 19 66Z', flame2='M-10 67C-14 56 -8 50 -8 42C-3 48 -1 44 0 34C4 44 6 50 9 44C10 54 14 58 9 67Z';
const HEADR=both(P([[H,'M18 -24C42 -34 62 -56 98 -50C122 -44 128 -22 122 -4C108 -26 90 -30 74 -22C60 -14 50 -4 34 6Z']],3)+F(HD,'M122 -4C108 -26 90 -30 74 -22C60 -14 50 -4 34 6L31 0C52 -16 66 -32 88 -34C106 -34 118 -20 122 -4Z',.75)+P([[H,'M38 8L66 12L42 24Z'],[H,'M38 26L60 38L36 42Z']],2.6))
 +P([[D,'M-40 6C-46 44 -36 84 -18 94L18 94C36 84 46 44 40 6Z'],['#2a070c','M-32 4C-36 42 -28 70 -16 78L16 78C28 70 36 42 32 4Z']],3)
 +P([['#ff6a1c',flame]],0)+P([['#ffd45a',flame2]],0)
 +P([[T,'M-28 76l1 -26 13 25zM28 76l-1 -26 -13 25zM-12 80l5 -14 6 14zM12 80l-5 -14 -6 14z']],2.4)
 +P([[RL,'M-28 78C-14 84 14 84 28 78L20 96L10 102L-10 102L-20 96Z']],2.8)
 +P([[T,'M-31 8l5 32 11 -26zM31 8l-5 32 -11 -26zM-14 12l5 16 7 -14zM14 12l-5 16 -7 -14z']],2.4)
 +P([[R,'M-24 -32L0 -42L24 -32L42 -8L40 14L26 20L15 13L0 17L-15 13L-26 20L-40 14L-42 -8Z']],3.2)
 +F(RL,'M-9 -34L9 -34L14 -2L18 8L0 12L-18 8L-14 -2Z',.85)+F(D,'M-13 -18L13 -18L9 -14L-9 -14ZM-14 -10L14 -10L10 -6L-10 -6Z',.7)
 +both(F(L,'M9 6C11 0 19 1 21 7C18 11 12 11 9 6Z')+eye('M36 -14L10 -4L13 5L30 3Z')+`<path d="M22 -8l1 9" stroke="#300" stroke-width="3"/>`+P([[D,'M42 -24L6 -9L8 -2L40 -13Z']],2.4));
const plates=(x0,y0,y1,n,w0,w1)=>[...Array(n)].map((_,i)=>{ const t=i/(n-1), y=y0+(y1-y0)*t, w=w0+(w1-w0)*Math.sin((t*.8+.1)*Math.PI); return `<path d="M${x0-w} ${y}Q${x0} ${y+7} ${x0+w} ${y}" fill="none" stroke="#a34a1c" stroke-width="3"/>`; }).join('');
const spikes=l=>P(l.map(([x,y,r,k])=>{ const c=Math.cos(r), s=Math.sin(r), q=(u,v)=>`${(x+(u*c-v*s)*k).toFixed(1)} ${(y+(u*s+v*c)*k).toFixed(1)}`; return [WD,`M${q(-9,2)}L${q(0,-24)}L${q(9,2)}Z`]; }),2.6);
// "הקשקשים נסדקו": סדקים זוהרים בכתום וצהוב, מוסתרים עד שיש לו glow (dragon.css). l = קווים שבורים של נקודות [x,y], ו-w = עובי. בלי g בפנים, בגלל FLAT
const cracks=(l,w)=>{ const d=l.map(p=>'M'+p.map(([x,y])=>`${x.toFixed(1)} ${y.toFixed(1)}`).join('L')).join(''), s=(c,k,o,x='')=>`<path${x} d="${d}" fill="none" stroke="${c}" stroke-width="${(w*k).toFixed(1)}" stroke-linejoin="round" stroke-linecap="round" opacity="${o}"/>`; return `<g class="gl">${s('#ff7a1c',3.2,.38)}${s('#ff7a1c',1.7,1)}${s('#ffe65a',.75,1,' class="pu"')}</g>`; };
// סדקים על שתי הזרועות: אותם קווים גם בצד השני. ועל המצח, ביחידות של SKULL (מעל הגבות, רחוק מהעיניים), במקום ובגודל של הראש
const armCracks=(l,w)=>cracks([...l,...l.map(p=>p.map(([x,y])=>[-x,y]))],w);
const BROW=[[[1,-41],[-3,-35],[3,-30],[-1,-24]],[[-3,-35],[-11,-32],[-15,-26],[-22,-24]],[[3,-30],[11,-31],[15,-26],[23,-25]],[[11,-31],[15,-36]],[[-11,-32],[-13,-37]]], browCracks=(x,y,k,w,r=0)=>{ const c=Math.cos(r*Math.PI/180), s=Math.sin(r*Math.PI/180); return cracks(BROW.map(p=>p.map(([u,v])=>[x+(u*c-v*s)*k,y+(u*s+v*c)*k])),w); };
const big=()=>innerWidth>=900;
// wd = חצי רוחב המסך ביחידות שלנו. הציורים נבנו לשורה עליונה שנגמרת ב-y0, ומוקטנים לגובה שיש באמת (k). הכנפיים תמיד מקצה לקצה
// צללית של ציור, בצבע אחד (currentColor), בלי הזוהר ובלי הפה הפתוח
const FLAT=s=>s.replace(/<!--o-->.*?<!--\/o-->/gs,'').replace(/<g class="gl[^"]*">.*?<\/g>/gs,'').replace(/(fill|stroke)="(?!none)[^"]*"/g,'$1="currentColor"');
const wrap=(wd,s)=>`<svg viewBox="${-wd} 0 ${2*wd} 100" aria-hidden="true">${s}</svg>`;
const wings=(wd,b,k,w,dy=0)=>`<g class="wngs" transform="translate(0 ${dy}) scale(${(wd/(b?720:195)).toFixed(3)} ${k.toFixed(3)})">${both(wing(w))}</g>`, fit=(k,s,dy=0)=>`<g transform="translate(0 ${dy.toFixed(1)}) scale(${k.toFixed(3)})">${s}</g>`;
// ---------- הכניסה: כפות על שפת הלוח (rim), ואז הראש מעליה. back = מאחורי הלוח ----------
const PEEK={ back:(wd,rim)=>{ const b=big(), k=Math.max(.7,rim/112); return wrap(wd,wings(wd,b,k,b?{ S:[70,120],K:[262,12],T:[706,84],a:[596,190],b:[420,190],B:[110,240],th:38 }:{ S:[44,96],K:[104,10],T:[194,70],a:[178,132],b:[134,132],B:[60,170],th:24 })+fit(k,F(R,b?'M-150 90C-110 44 110 44 150 90L150 300L-150 300Z':'M-88 70C-64 34 64 34 88 70L88 240L-88 240Z'))); },
  feet:(wd,rim)=>{ const b=big(); return wrap(wd,both(at(b?300:128,rim+(b?2:4),b?1.7:1.02,foot))); },
  head:(wd,rim)=>{ const b=big(); return wrap(wd,at(0,rim+(b?14:8),b?2.1:1.7,HEADS)); } };
// ---------- שלב 1: יושב על 3 המשבצות. שני הראשים באותו ציור: ‏.open מוצג כשהאש מסומנת (‎.opn), אז פה שנפתח לא בונה ציור חדש ----------
const SIT=(wd,y)=>{ const b=big(), y0=b?170:172, k=y/y0, s=b?2.05:1.08, X=n=>n*s, f=y0-34, Y=y0, w=b?{ S:[96,104],K:[250,12],T:[706,84],a:[584,186],b:[392,104],B:[110,118],th:34 }:{ S:[42,92],K:[94,12],T:[193,62],a:[176,112],b:[130,110],B:[62,120],th:20 };
  const hind=P([[D,`M${X(40)} ${Y-82}C${X(84)} ${Y-96} ${X(112)} ${Y-70} ${X(104)} ${Y-34}L${X(100)} ${Y-14}L${X(60)} ${Y-14}Z`]],3.6)+at(X(98),Y-24,b?1.1:.76,foot);
  const arm=P([[R,`M${X(30)} ${Y-104}C${X(66)} ${Y-112} ${X(82)} ${Y-86} ${X(74)} ${Y-58}L${X(68)} ${f+6}L${X(40)} ${f+6}L${X(42)} ${Y-60}C${X(30)} ${Y-74} ${X(24)} ${Y-90} ${X(30)} ${Y-104}Z`]],3.6)+F(RL,`M${X(44)} ${Y-100}C${X(62)} ${Y-102} ${X(72)} ${Y-84} ${X(66)} ${Y-66}C${X(60)} ${Y-84} ${X(54)} ${Y-90} ${X(44)} ${Y-100}Z`,.8)+P([[WD,`M${X(74)} ${Y-66}l${X(16)} -12 ${X(-13)} 26Z`]],2.6)+at(X(56),f+8,b?1.36:.96,foot);
  return wrap(wd,wings(wd,b,k,w)+fit(k,taper(D,X(70),Y-30,X(b?160:132),Y-2,X(b?150:124),Y-66,b?26:20,7)+P([[O,`M${X(b?150:124)-7} ${Y-60}l8 -26 14 20 -9 12Z`]],3)+both(hind)
   +P([[R,`M${X(-46)} ${Y-100}C${X(-62)} ${Y-60} ${X(-54)} ${Y-20} ${X(-34)} ${Y-6}L${X(34)} ${Y-6}C${X(54)} ${Y-20} ${X(62)} ${Y-60} ${X(46)} ${Y-100}Z`],[O,`M${X(-24)} ${Y-100}C${X(-34)} ${Y-60} ${X(-30)} ${Y-24} ${X(-20)} ${Y-6}L${X(20)} ${Y-6}C${X(30)} ${Y-24} ${X(34)} ${Y-60} ${X(24)} ${Y-100}Z`]],3.6)+plates(0,Y-62,Y-16,4,X(22),X(27))
   +spikes([[X(-34),Y-104,-.7,1],[X(34),Y-104,.7,1]])+both(arm)+armCracks([[[X(61),Y-99],[X(65),Y-88],[X(58),Y-79],[X(66),Y-68],[X(59),Y-56],[X(62),Y-45]],[[X(65),Y-88],[X(73),Y-84]],[[X(66),Y-68],[X(72),Y-62]],[[X(59),Y-56],[X(51),Y-50]]],b?3.6:2.4)+P([[R,`M-34 60L34 60L${X(30)} ${Y-76}C14 ${Y-66} -14 ${Y-66} ${X(-30)} ${Y-76}Z`]],3.6)+`<g class="hd"><g class="shut">${at(0,b?68:74,b?1.32:1.16,HEADS)}</g><!--o--><g class="open">${at(0,b?68:74,b?1.32:1.16,HEADV)}</g><!--/o--></g>`+browCracks(0,b?68:74,b?1.32:1.16,b?2.6:1.9))); };
// ---------- שלב 2: צולל אל השחקן. הראש והטפרים קרובים וגדולים, הגוף מתרחק מאחור ----------
const DIVE=(wd,y)=>{ const b=big(), k=y/(b?172:176), w=b?{ S:[40,72],K:[250,20],T:[704,176],a:[540,190],b:[372,110],B:[60,116],th:44 }:{ S:[28,60],K:[100,14],T:[193,120],a:[160,112],b:[112,100],B:[36,92],th:26 }, ax=b?196:104, ay=b?132:126, tk=b?1.24:.9;
  const arm=taper(R,b?46:30,b?84:72,ax*.86,b?62:58,ax,ay-14,b?40:28,b?56:42,3.6);
  return wrap(wd,wings(wd,b,k,w)+fit(k,taper(D,8,58,-6,26,b?74:52,-14,b?48:38,10)
   +P([[D,b?'M-74 78C-70 34 -36 14 0 14C36 14 70 34 74 78C62 118 -62 118 -74 78Z':'M-54 70C-50 32 -26 18 0 18C26 18 50 32 54 70C46 104 -46 104 -54 70Z']],3.6)+F(R,b?'M-58 74C-54 40 -28 22 0 22C28 22 54 40 58 74C40 96 -40 96 -58 74Z':'M-42 66C-38 38 -20 26 0 26C20 26 38 38 42 66C30 88 -30 88 -42 66Z')
   +spikes(b?[[-46,34,-.75,1.1],[46,34,.75,1.1],[-20,20,-.25,1.2],[20,20,.25,1.2]]:[[-33,34,-.75,.9],[33,34,.75,.9]])
   +both(arm+at(ax,ay,tk,talon,-8))+`<g class="hd">${at(0,b?110:104,b?1.5:1.26,HEADV)}</g>`)); };
// ---------- שלב 3: רכון מעל הלוח. הכתפיים גבוהות מהראש, המרפקים בחוץ, והפה פתוח מעל השורה השנייה ----------
const LEAN=(wd,y)=>{ const b=big(), Y=b?196:183, k=Math.max(y/Y,b?.6:.62), s=b?1.7:1, X=n=>n*s, w=b?{ S:[96,84],K:[310,8],T:[706,30],a:[650,150],b:[420,120],B:[130,112],th:40 }:{ S:[58,78],K:[104,8],T:[194,20],a:[188,100],b:[138,112],B:[74,112],th:22 };
  const crack=`<path d="M${X(98)} ${Y-6}l14 -6 6 8 14 -4M${X(84)} ${Y+1}l-8 10 6 6" fill="none" stroke="#ff9a4a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  const arm=crack+P([[R,`M${X(24)} ${Y-140}C${X(64)} ${Y-162} ${X(96)} ${Y-138} ${X(94)} ${Y-108}C${X(118)} ${Y-92} ${X(114)} ${Y-66} ${X(104)} ${Y-34}L${X(74)} ${Y-34}C${X(78)} ${Y-58} ${X(76)} ${Y-72} ${X(58)} ${Y-80}C${X(34)} ${Y-90} ${X(20)} ${Y-112} ${X(24)} ${Y-140}Z`]],3.8)
   +F(RL,`M${X(42)} ${Y-138}C${X(68)} ${Y-148} ${X(86)} ${Y-130} ${X(84)} ${Y-110}C${X(74)} ${Y-126} ${X(62)} ${Y-132} ${X(42)} ${Y-138}Z`,.8)+P([[WD,`M${X(104)} ${Y-100}l${X(20)} -18 ${X(-9)} 32Z`],[WD,`M${X(70)} ${Y-150}l${X(12)} -24 ${X(8)} 32Z`]],2.8)+at(X(88),Y-26,b?1.4:1,foot);
  return wrap(wd,wings(wd,b,k,w)+fit(k,both(P([[D,`M${X(10)} ${Y-150}C${X(40)} ${Y-176} ${X(60)} ${Y-150} ${X(64)} ${Y-60}L${X(10)} ${Y-40}Z`]],3.6))
   +spikes([[X(-16),Y-154,-.2,b?1.5:1.1],[X(16),Y-154,.2,b?1.5:1.1]])+both(arm)+armCracks([[[X(48),Y-147],[X(56),Y-138],[X(66),Y-141],[X(72),Y-130],[X(82),Y-126]],[[X(66),Y-141],[X(70),Y-148]],[[X(88),Y-92],[X(98),Y-84],[X(91),Y-72],[X(99),Y-62],[X(92),Y-50],[X(94),Y-40]],[[X(98),Y-84],[X(106),Y-82]],[[X(91),Y-72],[X(83),Y-68]],[[X(99),Y-62],[X(105),Y-56]]],b?3.8:2.6)+P([[R,`M${X(-34)} ${Y-140}C${X(-18)} ${Y-156} ${X(18)} ${Y-156} ${X(34)} ${Y-140}L${X(36)} ${Y-60}L${X(-36)} ${Y-60}Z`]],0)+`<g class="hd">${at(b?-6:-3,b?118:114,b?1.44:1.16,HEADR,4)}</g>`+browCracks(b?-6:-3,b?118:114,b?1.44:1.16,b?2.6:1.9,4),y-Y*k)); };
const LAIR=(W2,HH,h)=>{ let z=7; const r=()=>(z=z*16807%2147483647)/2147483647, n=Math.round(W2/46), col=(c,y0,y1,step,j)=>{ let d=`M0 ${HH}L0 ${y0}`; for(let x=0;x<=W2+step;x+=step){ const e=Math.abs(x/W2-.5)*2; d+=`L${(x+r()*step*.4).toFixed(0)} ${(y0+(y1-y0)*(1-e)+r()*j).toFixed(0)}`; } return F(c,d+`L${W2} ${HH}Z`); };
  const st=[...Array(n+2)].map((_,i)=>{ const x=i*W2/n+r()*14, l=(10+r()*34)*(.5+Math.abs(x/W2-.5)*1.7)*(W2>900?1.6:1), w=12+r()*16; return `M${x-w} -4L${x+w} -4L${x+(r()-.5)*8} ${l}Z`; }).join('');
  const fl=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${F('#d8431a','M-20 10C-30 -14 -14 -22 -18 -44C-6 -34 -4 -26 0 -20C2 -40 10 -46 10 -64C24 -44 14 -30 22 -14C27 -4 26 4 20 10Z')}${F('#ff9a2e','M-12 10C-16 -8 -8 -14 -10 -26C-2 -18 0 -12 3 -10C4 -22 8 -26 9 -34C16 -20 10 -14 14 -4C16 4 15 8 12 10Z')}${F('#ffe07a','M-5 10C-7 0 -3 -4 -3 -12C3 -4 7 0 6 10Z')}</g>`;
  const big2=W2>900, fs=big2?[[70,1.5],[180,1.1],[300,1.7],[1140,1.7],[1262,1.1],[1372,1.5]]:[[24,.8],[64,1.05],[326,1.05],[366,.8]];
  const cr=[...Array(big2?26:12)].map(()=>{ let x=r()*W2, y=h+40+r()*(HH-h-60), d=`M${x} ${y}`; for(let i=0;i<4;i++){ x+=r()*44-20; y+=8+r()*20; d+=`L${x.toFixed(0)} ${y.toFixed(0)}`; } return d; }).join('');
  return `<svg class="lairbg" viewBox="0 0 ${W2} ${HH}" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="lg" cx=".5" cy="${h*.75/HH}" r=".62"><stop offset="0" stop-color="#ffb44a"/><stop offset=".25" stop-color="#e2571e"/><stop offset=".6" stop-color="#7a2418"/><stop offset="1" stop-color="#2c1418"/></radialGradient><linearGradient id="ld" x2="0" y2="1"><stop offset="0" stop-color="#1c1013" stop-opacity="0"/><stop offset="${(h+30)/HH}" stop-color="#1c1013" stop-opacity=".1"/><stop offset="${(h+110)/HH}" stop-color="#1c1013" stop-opacity=".82"/><stop offset="1" stop-color="#120a0c" stop-opacity=".9"/></linearGradient><linearGradient id="le" x2="0" y2="1"><stop offset="0" stop-color="#1c1013" stop-opacity="0"/><stop offset=".12" stop-color="#1c1013" stop-opacity=".45"/><stop offset="1" stop-color="#120a0c" stop-opacity=".6"/></linearGradient></defs><rect width="${W2}" height="${HH}" fill="url(#lg)"/>${col('#8a3320',h*.12,h*.72,big2?52:26,h*.14)}${col('#5a2a26',h*.3,h*.95,big2?64:30,h*.16)}${col('#3a2226',h*.62,h*1.25,big2?58:28,h*.16)}${F('#26161a',st)}<rect width="${W2}" height="${HH}" fill="url(#ld)"/><path d="${cr}" fill="none" stroke="#c8481c" stroke-opacity=".55" stroke-width="2.4"/>${fs.map(([x,k])=>fl(x,h+(big2?-6:4),k*(big2?1.25:1))).join('')}${big2?F('#2b1a1e',`M0 ${h+60}L0 ${h-14}L60 ${h-4}L120 ${h-20}L200 ${h-2}L280 ${h-16}L380 ${h}L380 ${h+60}Z`)+F('#2b1a1e',`M1440 ${h+60}L1440 ${h-12}L1370 ${h-2}L1300 ${h-20}L1220 ${h-4}L1140 ${h-16}L1060 ${h}L1060 ${h+60}Z`):''}<rect y="${h-20}" width="${W2}" height="${HH-h+20}" fill="url(#le)"/></svg>`; };
// ---------- הכננת. במקום עמוד, באותם חוקים. המצב שלה (פנויה, משוכה) ב-CSS
const winch=()=>`<svg class="pl wnc" viewBox="0 0 120 112" aria-hidden="true">${P([['#5a3a20','M14 96L32 40L48 40L40 96Z'],['#5a3a20','M106 96L88 40L72 40L80 96Z'],['#7a5230','M26 44L94 44L94 68L26 68Z'],['#8c96aa','M38 40L48 40L48 72L38 72ZM56 40L66 40L66 72L56 72ZM74 40L84 40L84 72L74 72Z'],['#444b5c','M10 96L110 96L110 108L10 108Z']])}<g class="hnd">${P([['#e2b04f','M94 50L112 26L118 32L100 60Z']])}</g></svg>`;
// ---------- המובס, למסך הסיום: שוכב, עיניים עצומות, קולר ברזל עם שרשרת קרועה, והאבן סדוקה לפניו ----------
const lid=both(F(L,'M13 24C16 17 27 17 29 25C25 31 16 31 13 24Z')+'<path d="M31 -3C25 5 15 7 9 2" fill="none" stroke="#160608" stroke-width="4" stroke-linecap="round"/>'+P([[D,'M36 -14L6 -3L8 3L34 -5Z']],2.2));
const SLAIN=()=>{ const head=HEADS.replace(FACE,lid), iron='#8c96aa', ring=(x,y,r)=>`<ellipse cx="${x}" cy="${y}" rx="7" ry="10" transform="rotate(${r} ${x} ${y})" fill="none" stroke="${L}" stroke-width="8.5"/><ellipse cx="${x}" cy="${y}" rx="7" ry="10" transform="rotate(${r} ${x} ${y})" fill="none" stroke="${iron}" stroke-width="4"/>`;
  return `<svg viewBox="-252 -4 484 224" aria-hidden="true"><ellipse cx="0" cy="196" rx="205" ry="20" fill="#0007"/>`+both(wing({ S:[56,96],K:[112,26],T:[208,176],a:[168,170],b:[122,176],B:[64,168],th:22 }))
   +P([[D,'M150 190C206 196 214 156 184 142L176 154C190 162 182 176 150 172Z'],[O,'M188 146L176 122L204 132Z']],3.4)+spikes([[6,72,-.72,1.25],[36,49,-.42,1.4],[72,42,.06,1.5],[108,56,.52,1.35],[134,86,.86,1.15]])
   +P([[R,'M-34 188C-44 110 6 40 66 40C128 40 164 104 156 188Z'],[O,'M-8 190C-8 160 20 140 56 140C94 140 118 160 120 190Z']],3.8)+F(RL,'M-14 128C2 82 34 58 70 58C44 74 18 100 8 140Z',.7)+at(132,190,1.05,foot)+at(26,192,1.05,foot)
   +taper(R,56,112,-28,26,-96,132,70,46)+F(R,'M34 46L62 54L94 88L36 143L20 126Z')+spikes([[-6,50,-.5,1.05],[-34,58,-.8,.95]].map(([x,y,q,k])=>[x,y+1,q,k]))
   +`<g transform="translate(-20 77) rotate(-20)">${P([[iron,'M-17 -36Q-7 0 -17 38L15 38Q25 0 15 -36Z'],['#5c6578','M7 -36Q17 0 7 38L15 38Q25 0 15 -36Z']],3.8)}<path d="M-11 -31Q-2 0 -11 32" fill="none" stroke="#d5dbe6" stroke-width="3.5" stroke-linecap="round"/><g fill="#2b3040"><circle cx="0" cy="-25" r="3.4"/><circle cx="6" cy="-2" r="3.4"/><circle cx="1" cy="22" r="3.4"/></g></g>`+ring(0,124,-12)+ring(6,142,30)+ring(3,160,-14)
   +at(-122,146,1.12,head,13)+`<g transform="translate(-22 196)">${P([['#3a2a33','M-19 8C-27 -8 -15 -31 2 -31C18 -31 27 -8 19 8C10 14 -10 14 -19 8Z']],3.2)}<path d="M2 -29L-5 -16L5 -7L-3 8M5 -7L14 -2M-5 -16L-14 -12" fill="none" stroke="#ff9a4a" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></g></svg>`; };
DC.dragonArt={ FLAT, SLAIN, PEEK, SIT, DIVE, LEAN, LAIR, HEAD:()=>HEADS };
Object.assign(DC.j2art.props,{ winch }); DC.addFigure('cinderwing',DC.j2art.dragon,'0 -40 400 370','104 -30 194 194');
})();
