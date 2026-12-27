// דרקונים ואויבים של מסע 2: ציור מקורי, רק למוקאפים. אותו סגנון כמו game/src/figures.js (צבע שטוח, קו כהה)
(function(){
const LEAD='#0c0d14', f=n=>+n.toFixed(1);
const sh=(c,d,w=3.4)=>`<path d="${d}" fill="${c}" stroke="${LEAD}" stroke-width="${w}" stroke-linejoin="round"/>`;
// ---------- צינור שמתעבה ומצטמצם (צוואר, גוף, זנב, רגליים): נקודות [x,y,רדיוס] ----------
function curve(P,n=14){ const o=[], g=i=>P[Math.max(0,Math.min(P.length-1,i))]; for(let i=0;i<P.length-1;i++) for(let k=0;k<n;k++){ const t=k/n, a=g(i-1),b=g(i),c=g(i+1),d=g(i+2); o.push([0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t))); } o.push(P.at(-1)); return o; }
const nrm=(C,i)=>{ const a=C[Math.max(0,i-1)], b=C[Math.min(C.length-1,i+1)], l=Math.hypot(b[0]-a[0],b[1]-a[1])||1; return [-(b[1]-a[1])/l,(b[0]-a[0])/l]; };
const edge=(C,s,k=1,to=1)=>C.map((p,i)=>{ const n=nrm(C,i); return [f(p[0]+n[0]*p[2]*s*k),f(p[1]+n[1]*p[2]*s*k)]; });
const poly=l=>'M'+l.map(p=>p.join(' ')).join('L')+'Z';
const cap=(C,i,s)=>{ const p=C[i], n=nrm(C,i), d=[n[1]*s,-n[0]*s], o=[]; for(let k=1;k<6;k++){ const a=Math.PI*k/6; o.push([f(p[0]+p[2]*(n[0]*Math.cos(a)*s+d[0]*Math.sin(a)*.8)),f(p[1]+p[2]*(n[1]*Math.cos(a)*s+d[1]*Math.sin(a)*.8))]); } return o; };
const tube=(c,P)=>{ const C=curve(P); return sh(c,poly([...edge(C,1),...cap(C,C.length-1,1),...edge(C,-1).reverse(),...cap(C,0,-1)])); };
// בטן: רצועה לאורך צד אחד, עם קווים
function belly(c,line,P,s,w=.62){ const C=curve(P), a=edge(C,s,.98), b=edge(C,s,1-w*1.35); let o=`<path d="${poly([...a,...[...b].reverse()])}" fill="${c}" stroke="${LEAD}" stroke-width="2.4" stroke-linejoin="round"/>`; for(let i=5;i<C.length-3;i+=5) o+=`<path d="M${a[i].join(' ')}L${b[i].join(' ')}" stroke="${line}" stroke-width="2.6"/>`; return o; }
// קוצים לאורך הגב
function spikes(c,P,s,every=6,h=15,lean=6,from=2){ const C=curve(P); let o=''; for(let i=from;i<C.length-3;i+=every){ const n=nrm(C,i), m=nrm(C,i+3), p=C[i], q=C[Math.min(C.length-1,i+4)], a=[p[0]+n[0]*p[2]*s*.9,p[1]+n[1]*p[2]*s*.9], b=[q[0]+m[0]*q[2]*s*.9,q[1]+m[1]*q[2]*s*.9], hh=h*Math.min(1,p[2]/16+.35), t=[(a[0]+b[0])/2+n[0]*s*hh+(b[0]-a[0])/9*lean/3,(a[1]+b[1])/2+n[1]*s*hh+(b[1]-a[1])/9*lean/3]; o+=sh(c,poly([a,t,b].map(x=>x.map(f))),2.8); } return o; }
// כנף: כתף, פרק, וקצות אצבעות. הקרום קעור בין אצבע לאצבע
function wing(mem,dark,bone,S,W,T,dip=.24){ let d=`M${S}L${W}L${T[0]}`; for(let i=0;i<T.length-1;i++){ const a=T[i], b=T[i+1], m=[(a[0]+b[0])/2,(a[1]+b[1])/2], q=[f(m[0]+(W[0]-m[0])*dip*2),f(m[1]+(W[1]-m[1])*dip*2)]; d+=`Q${q} ${b}`; } const l=T.at(-1), q=[f((l[0]+S[0])/2+(W[0]-l[0])*.12),f((l[1]+S[1])/2+(W[1]-l[1])*.12)]; d+=`Q${q} ${S}Z`;
  let o=sh(mem,d); for(let i=0;i<T.length-1;i++){ const a=T[i], b=T[i+1], m=[(a[0]+b[0])/2,(a[1]+b[1])/2], q=[f(m[0]+(W[0]-m[0])*dip*2),f(m[1]+(W[1]-m[1])*dip*2)]; if(i%2===0) o+=`<path d="M${W}L${a}Q${q} ${b}Z" fill="${dark}"/>`; }
  o+=`<path d="${d}" fill="none" stroke="${LEAD}" stroke-width="3.4" stroke-linejoin="round"/>`;
  for(const t of T.slice(1)) o+=`<path d="M${W}L${t}" stroke="${LEAD}" stroke-width="6" stroke-linecap="round"/><path d="M${W}L${t}" stroke="${bone}" stroke-width="2.6" stroke-linecap="round"/>`;
  o+=tube(bone,[[...S,11],[(S[0]+W[0])/2+4,(S[1]+W[1])/2,8.5],[...W,7]])+tube(bone,[[...W,7],[(W[0]+T[0][0])/2,(W[1]+T[0][1])/2-3,5.5],[...T[0],2]]); return o; }
const claw=(x,y,n=3,s=1)=>[...Array(n)].map((_,i)=>sh('#fff1d2',`M${x-s*(4+i*11)} ${y-9}L${x-s*(15+i*11)} ${y+3}L${x-s*(-2+i*11)} ${y+1}Z`,2.2)).join('');
const foot=(c,x,y,s=1)=>sh(c,`M${x+s*13} ${y-14}C${x+s*16} ${y+2} ${x+s*4} ${y+2} ${x-s*8} ${y+2}L${x-s*30} ${y+2}C${x-s*34} ${y-10} ${x-s*16} ${y-18} ${x-s*8} ${y-20}Z`)+claw(x-s*2,y,3,s);
const G=(x,y,r,k,s)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
const svg=(w,h,s,cls='')=>`<svg class="fig mon ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
const eye=(x,y,c,k=1)=>`<path d="M${x-9*k} ${y+4*k}L${x+8*k} ${y-5*k}L${x+7*k} ${y+4*k}L${x-1*k} ${y+7*k}Z" fill="${c}" stroke="${LEAD}" stroke-width="2.2" stroke-linejoin="round"/><path d="M${x+1*k} ${y-2*k}L${x+2.5*k} ${y+5.5*k}" stroke="${LEAD}" stroke-width="2.8"/>`;
function redHead(ec,k){ const R='#c8322b',RD='#96211f',RL='#e2574a',H='#f3e3bd'; return sh(RD,'M-46 14L-8 20L18 16L10 34L-20 36L-44 28Z')+sh('#fff1d2','M-42 15L-37 25L-32 16ZM-26 17L-22 27L-16 18Z',1.8)+sh('#5a0f14','M-44 12L6 14L-8 22L-42 18Z',2)
    +sh(H,'M12 -16C34 -34 62 -34 82 -54C78 -26 54 -8 24 2Z')+sh(H,'M20 2C40 -4 56 -2 72 -10C62 10 42 18 22 16Z')
    +sh(R,'M-58 2C-58 -10 -46 -14 -34 -13C-26 -26 -8 -32 8 -28C26 -24 34 -8 30 12L16 24L2 14L-52 14Z')+sh(RL,'M-34 -13C-26 -26 -8 -32 8 -28L16 -18C0 -20 -18 -14 -30 -6Z',2.4)+sh('#fff1d2','M-54 13L-50 22L-45 14ZM-40 14L-36 23L-31 14ZM-20 14L-17 21L-12 14Z',1.8)+`<circle cx="-50" cy="0" r="2.8" fill="${LEAD}"/>`+eye(-10,-10,ec,k); }
// ---------- א. Red Dragon: זקוף, כנפיים פרושות, קרניים לאחור ----------
function red(){ const R='#c8322b',RD='#96211f',RL='#e2574a',B='#f0b463',BL='#b9772f',H='#f3e3bd',M='#7e1c26',MD='#5f1420';
  const neck=[[196,182,40],[158,146,29],[146,104,23],[118,74,21]], body=[[300,250,44],[262,214,52],[206,186,48],[178,166,36]], tail=[[312,262,32],[352,292,22],[388,268,14],[380,226,9],[360,206,5]];
  const head=redHead('#ffd83a',1.05);
  return svg(410,340,wing(MD,'#4a0f1a',RD,[204,160],[176,52],[[92,8],[74,60],[96,112],[140,140]])+tube(R,tail)+spikes(RD,tail,1,8,14)+sh(RD,'M360 212L336 196L346 172L362 184L376 164L384 196Z')
   +tube(RD,[[262,250,30],[236,284,19],[240,316,14]])+foot(RD,240,328)+tube(RD,[[196,214,22],[208,262,15],[202,308,12]])+foot(RD,202,322)
   +spikes(RD,body,1,7,16,-6)+tube(R,body)+belly(B,BL,[[276,262,40],[236,232,46],[196,204,42]],-1,.5)+spikes(RD,neck,1,6,17)+tube(R,neck)+belly(B,BL,neck,-1,.5)
   +tube(R,[[288,248,42],[314,284,24],[296,314,15]])+foot(R,294,330)+tube(R,[[180,204,27],[166,254,17],[158,306,13]])+foot(R,158,326)
   +wing(M,MD,R,[236,172],[262,44],[[402,22],[398,96],[372,150],[318,184]])+G(98,66,8,1.12,head)); }
// ---------- ב. Blue Dragon: נמוך, ארוך, קרן אחת ישרה, כנפיים מקופלות ----------
function blue(){ const R='#2f74c9',RD='#1d4d94',RL='#6fb0ee',B='#d9e6f2',BL='#8fa9c4',H='#e9f3ff',Y='#ffd84a';
  const spine=[[330,226,34],[272,196,48],[208,200,50],[160,206,38]], neck=[[168,208,36],[126,196,28],[104,160,22],[84,138,20]], tail=[[336,232,28],[384,250,19],[410,218,13],[388,184,9],[404,154,5]];
  const bolt=(x,y,k,r)=>G(x,y,r,k,sh(Y,'M4 -22L-10 2L-1 2L-6 22L12 -6L3 -6L10 -22Z',2.4));
  const head=sh(RD,'M-56 16L0 22L20 16L12 34L-18 36L-54 27Z')+sh('#12264a','M-54 12L8 14L-6 23L-50 18Z',2)+sh('#fff','M-50 17L-45 26L-40 18ZM-34 19L-29 28L-24 20Z',1.8)
    +sh(RL,'M18 -14C40 -30 60 -26 78 -36C74 -20 82 -10 70 0C76 8 70 18 56 18C48 26 30 24 20 16Z')+`<path d="M24 -6L70 -28M26 2L70 -2M26 10L58 18" stroke="${RD}" stroke-width="3"/>`
    +sh(R,'M-66 6C-66 -6 -54 -12 -40 -10C-30 -20 -10 -26 8 -23C24 -20 32 -6 28 12L16 22L2 14L-60 16Z')+sh(H,'M-46 -10C-52 -30 -50 -50 -40 -70C-34 -48 -28 -30 -26 -14Z')+`<path d="M-48 -26L-33 -30M-48 -40L-36 -44" stroke="#8fa9c4" stroke-width="2.6"/>`+sh('#fff','M-60 15L-56 24L-51 15ZM-44 15L-40 24L-35 15Z',1.8)+`<circle cx="-57" cy="3" r="2.6" fill="${LEAD}"/>`+eye(-8,-7,Y,1);
  return svg(430,300,tube(R,tail)+spikes(RL,tail,1,8,15)+sh(Y,'M404 160L386 142L398 140L392 116L420 138L408 140Z')
   +tube(RD,[[300,232,28],[288,262,17],[298,280,13]])+foot(RD,298,290)+tube(RD,[[190,232,24],[204,258,15],[198,280,12]])+foot(RD,198,290)
   +wing('#1a3f7c','#143162',RD,[226,170],[250,72],[[330,58],[350,104],[336,150]],.2)
   +spikes(RL,spine,1,6,20,-6)+tube(R,spine)+belly(B,BL,[[318,238,28],[264,216,40],[206,218,42],[164,220,30]],-1,.42)
   +spikes(RL,neck,1,6,17)+tube(R,neck)+belly(B,BL,neck,-1,.5)
   +tube(R,[[316,220,40],[344,252,24],[326,276,15]])+foot(R,324,290)+tube(R,[[168,218,28],[148,250,18],[140,274,13]])+foot(R,140,290)
   +wing('#2559a8','#1d4887',R,[212,172],[196,62],[[290,26],[330,82],[322,136],[276,176]],.2)+G(70,132,-4,1.12,head)+bolt(28,196,.8,14)); }
// ---------- ג. Green Dragon: צוואר נחש ארוך, מלופף על עמוד ----------
function green(){ const R='#3f9a4c',RD='#246438',RL='#8fd06a',B='#e6e08a',BL='#a7a04a',P='#8a4bb0';
  const back=[[312,274,24],[284,232,30],[214,222,34],[136,234,27],[112,204,23],[122,176,22]], front=[[142,168,25],[206,160,26],[262,142,24],[266,100,21],[224,78,19],[172,82,18],[128,74,18]], tail=[[312,274,24],[266,306,22],[196,312,18],[130,306,13],[84,282,8],[64,254,4]];
  const pillar=`<g stroke="${LEAD}" stroke-width="3.4" stroke-linejoin="round"><path d="M154 292h98v22h-98z" fill="#756b8c"/><path d="M166 62h74v232h-74z" fill="#a79dbd"/><path d="M216 62h24v232h-24z" fill="#7f7598"/><path d="M152 40h102v26H152z" fill="#c3bad4"/></g><path d="M182 72v214M200 72v214" stroke="#7f7598" stroke-width="4"/>`;
  const head=sh(RL,'M10 -14C22 -44 44 -58 70 -62C62 -46 66 -38 78 -34C66 -28 64 -18 74 -10C58 -10 48 0 28 8Z')+`<path d="M18 -10L62 -54M22 -4L68 -32M24 2L62 -12" stroke="${RD}" stroke-width="2.8"/>`
    +sh(RD,'M-54 14L-4 20L18 14L10 30L-18 33L-50 25Z')+sh('#2c1440','M-52 11L6 12L-8 20L-48 17Z',2)+sh('#c98af0','M-46 17C-62 22 -70 18 -78 28C-74 14 -64 10 -46 13Z',2)
    +sh(R,'M-64 2C-62 -8 -50 -10 -38 -9C-28 -22 -10 -28 6 -25C22 -22 30 -8 26 10L14 20L0 12L-58 13Z')+sh(RL,'M-38 -9C-28 -22 -10 -28 6 -25L12 -16C-4 -18 -20 -12 -32 -4Z',2.4)+sh('#fff','M-56 12L-53 22L-48 13ZM-40 13L-36 21L-32 13Z',1.8)+`<circle cx="-56" cy="0" r="2.4" fill="${LEAD}"/>`+eye(-9,-8,'#ffef6a',1)+sh(RL,'M-6 28L-2 44L6 28ZM-20 31L-17 42L-10 30Z',2.2);
  const leaf=(x,y,r,k)=>G(x,y,r,k,sh(RL,'M0 0C-20 -34 -16 -78 10 -112C40 -84 44 -36 22 0Z')+`<path d="M10 -104L11 -4M10 -30L-6 -48M11 -30L28 -48M10 -56L-4 -74M11 -56L26 -74" stroke="${RD}" stroke-width="3" fill="none"/>`);
  return svg(380,340,wing('#2b6f3d','#205530',RD,[298,226],[312,104],[[368,72],[374,138],[366,196]],.2)+tube(RD,back)+pillar+tube(R,tail)+spikes(RL,tail,1,8,12)+belly(B,BL,tail,-1,.4)
   +spikes(RL,front.slice(3),1,6,16,-6)+tube(R,front)+belly(B,BL,front,-1,.46)+tube(R,[[292,258,34],[322,288,20],[306,312,13]])+foot(R,304,326)
   +leaf(262,120,38,.72)+leaf(276,150,66,.6)+G(108,74,2,1.12,head)+[[34,122,9],[18,104,6],[46,142,6]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${P}" stroke="${LEAD}" stroke-width="2.4"/>`).join('')); }
// ---------- אויבים, ראש וכתפיים, למפה (viewBox ‏100×100) ----------
const bust=s=>`<svg class="fig bustf" viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`, B=(c,d)=>sh(c,d,2.6), dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${LEAD}" stroke-width="2"/>`;
const foes={
 kobold:()=>bust(B('#6b4a2c','M18 104C20 82 34 74 52 74C70 74 82 84 84 104Z')+B('#a8562f','M40 66L64 66L66 84L38 84Z')+B('#efe0b8','M58 26C64 12 76 8 86 10C78 18 78 28 70 36Z')+B('#efe0b8','M44 24C46 10 56 4 66 4C60 12 60 20 56 28Z')+B('#c46a38','M8 56C10 46 22 42 34 40C38 26 56 20 70 28C82 36 84 54 74 66C64 74 48 74 36 68L12 66Z')+B('#e29155','M10 60L36 62C48 66 56 66 64 62C58 74 44 76 34 72L14 68Z')+B('#fff1d2','M16 60L19 68L23 61ZM28 61L31 69L35 62Z')+dot(48,46,7.5,'#ffd83a')+`<path d="M48 40V52" stroke="${LEAD}" stroke-width="3.4"/><circle cx="14" cy="53" r="2" fill="${LEAD}"/>`+B('#c46a38','M72 40L94 34L82 54Z')),
 zombie:()=>bust(B('#4a4a5e','M12 104C14 84 32 78 50 78C68 78 86 84 88 104Z')+B('#7f9a76','M40 68H60V84H40Z')+B('#93b08a','M24 38C24 18 38 10 52 10C68 10 78 22 77 42C76 60 66 76 50 76C34 76 24 58 24 38Z')+B('#3b3348','M24 36C20 18 34 4 54 6C72 6 80 20 78 34C72 28 70 20 62 22C54 26 48 16 40 22C34 26 30 30 24 36Z')+dot(39,42,8.5,'#f4ecc8')+dot(63,44,5.5,'#f4ecc8')+`<circle cx="41" cy="43" r="2.6" fill="${LEAD}"/><circle cx="62" cy="45" r="2" fill="${LEAD}"/>`+B('#2c1a24','M36 60C44 56 58 56 66 62L62 69C54 65 46 65 38 68Z')+B('#f4ecc8','M42 59L44 65L48 58ZM56 58L57 65L61 60Z')+`<path d="M66 24L74 34M70 22L64 32" stroke="#5c2436" stroke-width="3"/>`),
 owlbear:()=>bust(B('#5d3b26','M4 104C6 78 24 68 50 68C76 68 94 78 96 104Z')+B('#8a5b38','M16 20L30 26C42 18 58 18 70 26L84 18C86 34 88 50 82 62C74 78 62 84 50 84C38 84 26 78 18 62C12 50 14 34 16 20Z')+B('#d8b98a','M50 40C44 26 22 28 20 46C20 62 40 66 50 54C60 66 80 62 80 46C78 28 56 26 50 40Z')+dot(35,46,10,'#ffb52e')+dot(65,46,10,'#ffb52e')+`<circle cx="36" cy="46" r="4.6" fill="${LEAD}"/><circle cx="64" cy="46" r="4.6" fill="${LEAD}"/>`+B('#5d3b26','M18 34L44 42L40 34L24 24ZM82 34L56 42L60 34L76 24Z')+B('#f0c04a','M38 54C44 48 56 48 62 54C62 66 56 72 50 82C44 72 38 66 38 54Z')+`<path d="M39 60C46 63 54 63 61 60" stroke="${LEAD}" stroke-width="2.4" fill="none"/>`),
 troll:()=>bust(B('#3f6b52','M4 104C6 82 28 74 50 74C72 74 94 82 96 104Z')+B('#5c9470','M22 40L-1 26L8 52L24 56ZM78 40L101 26L92 52L76 56Z')+B('#6fae84','M22 36C22 16 36 8 50 8C64 8 78 16 78 36C80 60 70 84 50 86C30 84 20 60 22 36Z')+B('#2a2436','M24 28C22 6 38 -2 52 2C70 -2 80 12 76 30C66 18 58 22 50 18C42 22 34 18 24 28Z')+B('#ffd83a','M30 42L45 46L42 52L32 50ZM70 42L55 46L58 52L68 50Z')+B('#558f69','M27 38L48 44L46 38L30 32ZM73 38L52 44L54 38L70 32Z')+B('#83c298','M45 44L55 44C58 54 62 62 58 70C54 76 46 76 42 70C38 62 42 54 45 44Z')+B('#2c1a24','M32 72C42 78 58 78 68 72L64 80C56 84 44 84 36 80Z')+B('#fff1d2','M35 77L38 64L42 78ZM65 77L62 64L58 78Z')),
 harpy:()=>bust(B('#7a4a8e','M50 70C30 56 14 58 -2 44C2 66 4 88 14 104H86C96 88 98 66 102 44C86 58 70 56 50 70Z')+B('#9a63b0','M2 62C10 72 20 78 32 80L22 104H10ZM98 62C90 72 80 78 68 80L78 104H90Z')+B('#e3b48e','M42 66H58V86H42Z')+B('#c14f7d','M50 4C26 2 16 22 20 48C22 62 16 70 14 76C28 76 34 68 34 60L66 60C66 68 72 76 86 76C84 70 78 62 80 48C84 22 74 2 50 4Z')+B('#f0c39c','M32 38C32 24 42 20 50 20C58 20 68 24 68 38C68 58 60 72 50 72C40 72 32 58 32 38Z')+B('#e06a96','M30 40C30 20 42 14 56 14C68 16 72 28 70 40C62 36 58 28 52 26C46 34 38 38 30 40Z')+B('#8ff0ff','M36 46L46 44L44 50L38 51ZM64 46L54 44L56 50L62 51Z')+dot(50,62,5.5,'#5a1430')+B('#ffd84a','M22 14L30 -2L34 14ZM66 14L72 -2L78 14ZM44 8L50 -6L56 8Z')),
 wyrm:()=>`<svg class="fig bustf" viewBox="0 0 100 100" aria-hidden="true">${G(58,52,6,.86,redHead('#ffd83a',1.5))}</svg>` };
DC.foe=k=>foes[k]();
const D={ red, blue, green };
DC.dragon=k=>D[k]();
})();
