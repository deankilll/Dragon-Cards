// הציורים של מסע 2: ה-Kobold, החדרים במפה והחפצים בזירה. ציור מקורי שלנו, מהמוקאפים המאושרים (design/mockups-journey2-0.2 ו-0.3).
// הגוף של Cinderwing במפה כמו במוקאפ, והראש הוא של שלבים 2 ו-3 (0.3).
(function(){
const L='#0c0d14';
const P=(l,w=3.4)=>l.map(([c,d])=>`<path d="${d}" fill="${c}" stroke="${L}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
const svg=(vb,body)=>`<svg class="fig mon" viewBox="${vb}" aria-hidden="true">${body}</svg>`;
const R='#b32630', D='#741520', W='#8a1a26', M='#5a0f1c', O='#f0903f', H='#efe2c4', Y='#ffd21f';
const ribs=d=>`<path d="${d}" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>`;
const claws=l=>P(l.map(([x,y])=>[H,`M${x} ${y}l-13 14 13-4 1 13 8-13 9 11 1-14 12 5-9-13Z`]),2.4);
const RL='#cf3b3c', HD='#bfa77e', T='#fff6df';
const F=(c,d,o=1)=>`<path d="${d}" fill="${c}" opacity="${o}"/>`;
const both=s=>`<g>${s}</g><g transform="scale(-1 1)">${s}</g>`;
const at=(x,y,k,s,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${s}</g>`;
const eye=(d,w=2.6)=>P([[Y,d]],w);
// ---------- הראש של Cinderwing, מלפנים. (0,0) = אמצע המצח
const HEADV=both(P([[H,'M14 -24C32 -34 48 -48 58 -74C70 -46 60 -18 34 -4Z'],[H,'M30 -4C46 -8 58 -18 66 -32C68 -10 56 8 34 12Z']],2.8)+F(HD,'M58 -74C70 -46 60 -18 34 -4L30 -10C52 -24 58 -46 58 -74Z',.75))
 +P([[D,'M-34 26C-36 52 -24 72 0 76C24 72 36 52 34 26Z'],['#2a070c','M-28 26C-28 48 -18 60 0 62C18 60 28 48 28 26Z'],['#d9534a','M-13 58C-12 44 12 44 13 58C8 61 -8 61 -13 58Z']],2.8)
 +P([[T,'M-24 62l3 -17 8 13zM24 62l-3 -17 -8 13zM-10 65l4 -11 5 11zM10 65l-4 -11 -5 11z']],2.2)
 +P([[R,'M-20 -34L0 -42L20 -34L36 -10L33 8L42 28C40 42 26 46 16 40L0 44L-16 40C-26 46 -40 42 -42 28L-33 8L-36 -10Z']],3.2)
 +F(RL,'M-8 -34L8 -34L13 6L20 24L0 30L-20 24L-13 6Z',.85)+F(D,'M-3 -38L3 -38L5 10L-5 10Z',.55)
 +both(P([[T,'M34 38l-4 22 -9 -18zM17 40l-3 13 -7 -12z']],2.4)+F(L,'M13 24C16 17 27 17 29 25C25 31 16 31 13 24Z')+eye('M30 -8L10 1L14 8L27 5Z')+`<path d="M20 -3l1 8" stroke="#300" stroke-width="3"/>`+P([[D,'M36 -14L6 -3L8 3L34 -5Z']],2.2));
// ---------- הגוף: מולך, חזיתי, כנפיים מקצה לקצה
const wing=P([[W,'M172 170C150 100 108 40 4 14L24 40L8 112C34 100 52 108 58 130C48 150 50 172 56 196C78 176 102 180 110 202C124 188 148 196 162 220Z']])+ribs('M168 168C146 104 104 48 12 18M100 62C66 82 56 106 58 130M126 98C108 128 106 166 110 202');
const A3=()=>svg('0 -40 400 370',wing+`<g transform="translate(400 0) scale(-1 1)">${wing}</g>`+
  P([[D,'M246 268C300 250 344 272 340 306C336 330 300 326 292 312C310 312 314 290 292 288C272 288 262 298 240 296Z'],[O,'M294 310L272 300L288 318L276 330L304 324Z'],
  [D,'M146 228C112 232 96 260 108 290L94 316L152 316L148 292L170 264Z'],[D,'M254 228C288 232 304 260 292 290L306 316L248 316L252 292L230 264Z'],
  [R,'M156 176C176 152 224 152 244 176C268 214 262 268 232 290C214 300 186 300 168 290C138 268 132 214 156 176Z'],
  [O,'M178 186C190 180 210 180 222 186C236 222 230 264 214 284C206 290 194 290 186 284C170 264 164 222 178 186Z'],
  [R,'M150 206C122 214 116 244 122 268L142 270C140 250 146 236 164 230Z'],[R,'M250 206C278 214 284 244 278 268L258 270C260 250 254 236 236 230Z']])+
  `<path d="M180 214h40M178 236h44M180 258h40" stroke="${D}" stroke-width="3"/>`+claws([[106,312],[268,312],[126,264],[260,264]])+
  `<g fill="none" stroke-linecap="round"><path d="M200 186C152 160 156 112 200 98C244 84 240 36 204 50" stroke="${L}" stroke-width="41"/><path d="M200 186C152 160 156 112 200 98C244 84 240 36 204 50" stroke="${R}" stroke-width="34"/><path d="M200 186C152 160 156 112 200 98C244 84 240 36 204 50" stroke="${O}" stroke-width="11" stroke-dasharray="11 7"/></g>`+
  at(200,46,1.12,HEADV));
// ---------- דמויות
const kobold=()=>svg('0 -60 200 290',P([
 ['#a5502c','M128 176C160 182 176 160 186 136C190 170 168 204 130 200Z'],['#8a3f22','M70 170L62 214L46 224L88 224L94 176Z'],['#8a3f22','M112 176L118 214L106 224L150 224L136 170Z'],
 ['#6b5a3a','M68 112C86 102 116 102 134 112L144 180L58 180Z'],['#3a2a1c','M62 156L140 154L141 166L61 168Z'],
 ['#c0622f','M70 118L38 142L46 156L80 136Z'],['#c0622f','M132 118L162 132L154 148L124 136Z'],
 ['#cfd6de','M36 146L8 96L20 92L52 138Z'],['#e2b04f','M30 140L58 132L60 142L34 152Z'],
 ['#c0622f','M66 62C74 30 128 30 138 62L134 92L112 112L84 112L40 96L44 82L68 76Z'],['#e8dcc0','M86 40L74 8L102 34Z'],['#e8dcc0','M118 38L142 12L132 46Z'],['#a5502c','M136 66L168 52L140 86Z'],
 ['#2a0d10','M42 94L86 100L80 108Z'],['#fff6df','M50 95l4 8 5-7zM66 98l4 8 5-7z'],['#ffd83a','M80 62L100 70L92 80L80 74Z'],
]));
const armor=()=>svg('0 0 240 300',P([
 ['#5d6577','M84 196L112 198L106 278L72 278Z'],['#5d6577','M128 198L156 196L168 278L134 278Z'],['#444b5c','M66 278L108 274L110 292L60 292Z'],['#444b5c','M132 274L174 278L180 292L130 292Z'],
 ['#8c96aa','M70 96C90 82 150 82 170 96L158 192L120 204L82 192Z'],['#b7c0d2','M112 90L128 90L128 196L120 200L112 196Z'],['#e2b04f','M82 176L158 176L156 192L84 192Z'],
 ['#8c96aa','M70 98L42 150L60 162L84 120Z'],['#8c96aa','M170 98L198 148L180 160L156 120Z'],['#b7c0d2','M46 90C58 68 90 76 92 100C76 112 58 110 46 90Z'],['#b7c0d2','M194 90C182 68 150 76 148 100C164 112 182 110 194 90Z'],
 ['#a3adc0','M92 36C92 6 148 6 148 36L146 82L120 94L94 82Z'],['#120e1b','M100 42L140 42L140 52L125 52L125 76L115 76L115 52L100 52Z'],['#c23a44','M112 14C116 -2 150 -2 168 14C150 12 140 20 128 22Z'],
 ['#76809a','M14 140C34 132 62 132 76 140C80 186 66 220 44 236C22 220 10 186 14 140Z'],['#b7c0d2','M44 154L56 178L44 214L32 178Z'],
 ['#cfd6de','M188 150L218 40L230 30L232 46L202 154Z'],['#e2b04f','M174 146L214 162L210 170L172 154Z'],
])+`<g class="eyes"><path d="M104 47h9M128 47h9" stroke="#7fe0ff" stroke-width="5"/></g>`);
const harpy=()=>svg('0 0 300 300',P([
 ['#6d4a8c','M118 130C80 84 42 76 8 92C26 100 30 112 24 126C38 122 48 128 46 142C60 138 70 146 68 160C84 154 102 160 116 170Z'],['#6d4a8c','M182 130C220 84 258 76 292 92C274 100 270 112 276 126C262 122 252 128 254 142C240 138 230 146 232 160C216 154 198 160 184 170Z'],
 ['#b98a3c','M130 212L122 258L104 278L126 270L130 282L138 264L142 214Z'],['#b98a3c','M158 214L162 264L170 282L174 270L196 278L178 258L170 212Z'],
 ['#8a63a8','M114 180C110 214 130 230 150 232C170 230 190 214 186 180Z'],['#e0a989','M124 112C138 102 162 102 176 112L180 180L120 180Z'],['#4f8a8c','M122 134C140 148 160 148 178 134L182 186L118 186Z'],
 ['#2f2440','M108 80C100 36 130 18 154 22C190 22 204 52 192 86C204 112 196 134 180 140L174 110L126 110L120 140C104 130 96 108 108 80Z'],
 ['#e0a989','M128 56C136 40 166 40 172 56L170 86C160 104 140 104 130 86Z'],['#7a1f30','M142 86C148 82 154 82 160 86C158 96 144 96 142 86Z'],['#ffd83a','M134 66l12 4-6 6zM166 66l-12 4 6 6z'],
])+`<g stroke="#ff9ad8" stroke-width="5" fill="none" stroke-linecap="round"><path d="M212 52c10 6 10 20 0 26M226 42c18 12 18 34 0 46M88 52c-10 6-10 20 0 26M74 42c-18 12-18 34 0 46"/></g>`);
const fanaticBody=[
 ['#6b3d8f','M78 96C58 130 48 220 36 286L178 286C168 214 160 130 140 96Z'],['#94478c','M94 110L124 110L140 286L80 286Z'],['#e2b04f','M94 120L124 120L126 134L93 134Z'],['#e2b04f','M84 250L134 250L136 262L82 262Z'],
 ['#6b3d8f','M84 112L40 162L58 178L96 142Z'],['#e0a989','M36 162a12 12 0 1 0 18 14Z'],['#8c96aa','M40 170L6 120L16 112L52 158Z'],
 ['#6b3d8f','M134 112L170 140L158 164L124 140Z'],['#e0a989','M160 138a12 12 0 1 0 10 20Z'],
 ['#55307a','M108 18C68 20 62 62 68 100C86 116 134 116 150 100C156 62 148 20 108 18Z'],['#120a16','M108 40C90 40 84 58 86 78C92 100 126 100 132 78C134 58 126 40 108 40Z'],
];
// קו בהיר מסביב לגלימה, כדי שהדמות תבלוט על הרצפה הבהירה והכהה
const fanatic=()=>svg('0 0 220 300',P(fanaticBody.map(([,d])=>['#f0c9ff',d]),11).replaceAll(`stroke="${L}"`,'stroke="#f0c9ff"')+P(fanaticBody)+`<g class="eyes"><path d="M95 68l10 3M123 68l-10 3" stroke="#ff5b7a" stroke-width="5" stroke-linecap="round"/></g>`+P([['#c23a80','M176 66C196 84 194 114 176 124C158 114 156 84 176 66Z'],['#ff9ad8','M176 84L184 100L176 112L168 100Z']]));
const wyrmling=()=>svg('0 0 280 260',P([
 ['#8e1f27','M112 132C92 92 60 76 20 74C36 90 38 106 34 118C50 114 60 122 62 134C78 130 92 140 100 156Z'],['#8e1f27','M168 132C188 92 220 76 260 74C244 90 242 106 246 118C230 114 220 122 218 134C202 130 188 140 180 156Z'],
 ['#9c2730','M172 210C210 214 240 196 246 168L262 172L250 150L232 166L242 168C234 190 206 194 180 188Z'],
 ['#8e1f27','M98 196L84 234L74 246L118 246L122 212Z'],['#8e1f27','M182 196L196 234L206 246L162 246L158 212Z'],
 ['#c23a40','M96 140C110 122 170 122 184 140C200 170 196 214 172 230C152 240 128 240 108 230C84 214 80 170 96 140Z'],['#f0b46a','M118 152C130 146 150 146 162 152C172 176 170 208 160 224C150 232 130 232 120 224C110 208 108 176 118 152Z'],
 ['#efe6d2','M108 52L86 18C108 22 122 34 128 50Z'],['#efe6d2','M172 52L194 18C172 22 158 34 152 50Z'],
 ['#c23a40','M140 36C180 36 196 66 190 90L170 122C158 138 122 138 110 122L90 90C84 66 100 36 140 36Z'],['#9c2730','M114 100C128 94 152 94 166 100L160 122C150 132 130 132 120 122Z'],['#fff6df','M124 118l5 10 6-9zM145 119l6 9 5-10z'],
])+`<g class="eyes">${P([['#ffd83a','M108 72a13 13 0 1 0 .1 0Z'],['#ffd83a','M172 72a13 13 0 1 0 .1 0Z']],3)}<path d="M108 76v18M172 76v18" stroke="#3a1400" stroke-width="5"/></g>`);
// ---------- חפצים
const col=s=>`<svg class="pl" viewBox="0 0 60 80" aria-hidden="true"><ellipse cx="30" cy="72" rx="25" ry="7" fill="#0b0a12"/>${s}</svg>`, Q=l=>P(l,2.4);
const pil={
 pen:()=>col(Q([['#6b4526','M14 14L20 6L26 14V70H14Z'],['#8a5c34','M26 12L32 3L38 12V71H26Z'],['#6b4526','M38 14L43 7L48 14V70H38Z'],['#8c96aa','M11 24H50V32H11Z'],['#8c96aa','M11 52H50V60H11Z']])+`<g fill="${L}"><circle cx="17" cy="28" r="1.6"/><circle cx="32" cy="28" r="1.6"/><circle cx="45" cy="28" r="1.6"/><circle cx="17" cy="56" r="1.6"/><circle cx="32" cy="56" r="1.6"/><circle cx="45" cy="56" r="1.6"/></g>`),
 tunnel:()=>col(Q([['#4c6a68','M6 70C8 54 14 50 16 34C18 20 24 14 28 3C34 12 38 20 41 34C44 50 52 54 54 70C40 76 20 76 6 70Z'],['#6d918b','M14 66C18 52 20 40 22 28L28 8C30 24 27 48 28 70C22 71 17 69 14 66Z'],['#3b5452','M44 71C44 62 46 56 49 46C54 54 57 62 57 70C53 73 48 73 44 71Z']])+'<path d="M9 60c5-5 9 2 14-2 5 5 9-1 13 2 5-4 10 2 15 0l2 9c-13 5-34 5-46 0Z" fill="#86b04a"/><path d="M34 26l5 12M31 44l8 6" stroke="#2c403f" stroke-width="2"/>'),
 temple:()=>col(Q([['#cfd3dc','M9 62H51V72H9Z'],['#f0eee8','M16 20H44V62H16Z'],['#b4b9c8','M35 20H44V62H35Z'],['#e2b04f','M12 56H48V62H12Z'],['#e2b04f','M8 11C8 5 16 5 17 11H43C44 5 52 5 52 11L46 20H14Z'],['#f0eee8','M8 3H52V9H8Z']])+'<path d="M22 22v33M29 22v33" stroke="#b4b9c8" stroke-width="2"/><path d="M17 21h26v9c-4 5-5-1-9 5-4-7-7 3-10-3-3 3-5 0-7-2Z" fill="#2b2630" opacity=".55"/>'),
 lair:()=>col(Q([['#5a4a52','M4 70C5 58 14 52 22 54C30 48 44 50 50 56C57 58 58 66 56 71C40 77 18 77 4 70Z'],['#e9d3a4','M17 57C10 40 20 13 30 11C41 13 50 40 43 57C36 65 24 65 17 57Z'],['#cfae74','M34 13C46 24 48 46 42 58C38 62 35 62 33 62C40 50 41 28 34 13Z'],['#4a3b44','M4 70C8 62 18 60 24 64C32 60 46 60 56 68C50 77 14 77 4 70Z']])+'<g fill="#a8542c"><circle cx="25" cy="28" r="3"/><circle cx="33" cy="38" r="3.6"/><circle cx="22" cy="44" r="2.6"/><circle cx="30" cy="52" r="2.2"/></g>') };
const barrel=()=>col(Q([['#7a4d28','M13 18C8 34 8 54 13 70C24 76 36 76 47 70C52 54 52 34 47 18C36 12 24 12 13 18Z'],['#8f5f34','M24 15C21 34 21 54 24 73L36 73C39 54 39 34 36 15Z'],['#a87444','M13 18C24 25 36 25 47 18C36 11 24 11 13 18Z'],['#8c96aa','M10 28C24 34 36 34 50 28L51 35C36 41 24 41 9 35Z'],['#8c96aa','M9 53C24 59 36 59 51 53L50 60C36 66 24 66 10 60Z']]));
const camp=()=>`<svg class="fig" viewBox="0 0 120 120" aria-hidden="true">${P([['#6b4526','M14 96L96 112L100 102L20 84Z'],['#8a5c34','M106 96L24 112L20 102L100 84Z'],['#e8541f','M60 6C70 30 98 46 92 76C88 96 74 102 60 102C44 102 30 94 28 74C26 56 38 50 40 34C48 40 52 44 52 52C60 42 62 26 60 6Z'],['#ffc23c','M62 48C70 62 80 68 76 84C74 94 66 98 60 98C50 98 44 92 44 82C44 72 52 70 54 60C58 64 62 58 62 48Z']])}</svg>`;
// הקובייה של קרב 4 במפה
// הקובייה הגדולה. inn = המקצוע של מי שבלוע, מצויר בפנים
const engulf=inn=>`<svg class="fig mon" viewBox="10 26 236 246" aria-hidden="true"><g opacity=".9">${P([['#2b7f6a','M30 84L78 42L224 42L224 218L176 262L30 262Z']],4)}</g>${P([['#e2b04f','M146 226a12 12 0 1 0 .1 0Z'],['#e2b04f','M160 212a12 12 0 1 0 .1 0Z'],['#e8dcc0','M40 218C40 202 66 202 66 218L63 228L58 228L58 236L48 236L48 228L43 228Z']],3)}<g fill="${L}"><circle cx="48" cy="217" r="3.4"/><circle cx="58" cy="217" r="3.4"/></g>${inn?`<g transform="rotate(-7 104 160)">${DC.token(inn).replace(/class="fig[^"]*"/,'x="38" y="72" width="132" height="158"')}</g>`:P([['#cfd6de','M120 222L164 150L172 156L130 228Z'],['#e2b04f','M112 214L140 232L136 240L108 222Z']],3)}<g opacity=".34">${P([['#8ff0d0','M30 84L176 84L176 262L30 262Z'],['#b9ffe8','M30 84L78 42L224 42L176 84Z'],['#3fae92','M176 84L224 42L224 218L176 262Z']],0)}</g><path d="M30 84H176V262H30ZM30 84L78 42H224V218L176 262M176 84L224 42" fill="none" stroke="${L}" stroke-width="4.4" stroke-linejoin="round"/><g fill="#e6fff6" opacity=".8"><path d="M40 96L64 96L40 138Z"/><circle cx="160" cy="112" r="7"/><circle cx="154" cy="136" r="4"/><circle cx="196" cy="120" r="7"/><circle cx="206" cy="170" r="5"/></g></svg>`;
// קובייה קטנה, אחרי הפיצול
const cubelet=()=>`<svg class="fig mon" viewBox="10 26 236 246" aria-hidden="true"><g opacity=".9">${P([['#2f8a72','M30 84L78 42L224 42L224 218L176 262L30 262Z']],5)}</g>${P([['#e8dcc0','M70 150C70 128 104 128 104 150L100 164L94 164L94 174L80 174L80 164L74 164Z'],['#cfd6de','M120 222L164 150L172 156L130 228Z'],['#e2b04f','M112 214L140 232L136 240L108 222Z']])}<g fill="${L}"><circle cx="81" cy="148" r="5"/><circle cx="94" cy="148" r="5"/></g><g opacity=".4">${P([['#8ff0d0','M30 84L176 84L176 262L30 262Z'],['#b9ffe8','M30 84L78 42L224 42L176 84Z'],['#3fae92','M176 84L224 42L224 218L176 262Z']],0)}</g><path d="M30 84H176V262H30ZM30 84L78 42H224V218L176 262M176 84L224 42" fill="none" stroke="${L}" stroke-width="6" stroke-linejoin="round"/><g fill="#e6fff6" opacity=".8"><path d="M40 96L68 96L40 142Z"/><circle cx="150" cy="112" r="9"/><circle cx="200" cy="120" r="8"/></g></svg>`;
// השלולית במקום שבו התפצלה
const goo=()=>`<svg class="goo" viewBox="0 0 200 120" aria-hidden="true"><path d="M14 66C4 44 38 40 52 34C64 14 96 26 112 22C140 10 168 26 172 46C200 56 196 86 168 90C150 108 122 98 104 102C76 114 58 98 44 94C24 92 16 80 14 66Z" fill="#4fb89a" opacity=".8" stroke="${L}" stroke-width="3"/><g fill="#a9f5da"><ellipse cx="70" cy="56" rx="18" ry="7"/><circle cx="126" cy="70" r="7"/><circle cx="150" cy="50" r="5"/></g></svg>`;
// ---------- רצפה של זירה: SVG קטן שנבנה פעם אחת, כמו האבן ב-look.css
const url=x=>`url("data:image/svg+xml,${encodeURIComponent(x)}")`;
const noise=(f,seed,o,k=2.6)=>`<filter id="a" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${f}" numOctaves="${o}" seed="${seed}" stitchTiles="stitch" result="n"/><feDiffuseLighting in="n" surfaceScale="${k}" diffuseConstant="1.05" lighting-color="#fff"><feDistantLight azimuth="235" elevation="60"/></feDiffuseLighting></filter><rect width="400" height="400" filter="url(#a)"/>`;
const tile=s=>url(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400">${s}</svg>`);
let z=11; const rnd=()=>(z=z*16807%2147483647)/2147483647;
const straw=[...Array(150)].map(()=>{ const x=rnd()*400,y=rnd()*400,a=rnd()*6.3,l=14+rnd()*22; return `<path d="M${x} ${y}q${Math.cos(a)*l/2+4} ${Math.sin(a)*l/2-3} ${Math.cos(a)*l} ${Math.sin(a)*l}" stroke="${rnd()<.5?'#fff':'#e8d9a0'}" stroke-opacity=".8" stroke-width="2.4" fill="none"/>`; }).join('');
const veins=()=>[...Array(13)].map(()=>{ let x=rnd()*400,y=rnd()*400,d=`M${x} ${y}`; for(let i=0;i<5;i++){ x+=20+rnd()*46; y+=rnd()*50-18; d+=`L${x} ${y}`; } return `<path d="${d}" stroke="#7f88a8" stroke-opacity=".55" stroke-width="${1+rnd()*2}" fill="none"/>`; }).join('');
const moss=()=>[...Array(22)].map(()=>`<ellipse cx="${rnd()*400}" cy="${rnd()*400}" rx="${14+rnd()*30}" ry="${8+rnd()*16}" fill="#9ad06a" opacity="${.25+rnd()*.3}"/>`).join('');
const cracks=()=>[...Array(16)].map(()=>{ let x=rnd()*400,y=rnd()*400,d=`M${x} ${y}`; for(let i=0;i<4;i++){ x+=rnd()*60-24; y+=12+rnd()*26; d+=`L${x} ${y}`; } return `<path d="${d}" stroke="#a3481f" stroke-opacity=".6" stroke-width="2.2" fill="none"/>`; }).join('');
const rock=()=>`<svg class="pl" viewBox="0 0 60 80" aria-hidden="true"><ellipse cx="30" cy="72" rx="25" ry="7" fill="#0b0a12"/>${Q([['#6a5862','M5 70C4 50 12 30 24 20L38 16C50 28 57 50 55 70C40 76 18 76 5 70Z'],['#8b7682','M10 66C10 48 18 32 26 24L36 20C32 38 24 50 24 70C18 70 13 69 10 66Z']])}<path d="M38 32l6 12-5 8 7 12" fill="none" stroke="#e8743a" stroke-width="2.6"/></svg>`;
const FLOOR={ lair:()=>tile(noise('.022 .02',33,5,6)+cracks()), pen:()=>tile(noise('.05 .02',7,3,2)+straw), tunnel:()=>tile(noise('.03 .035',21,5,5)+moss()), temple:()=>tile('<rect width="400" height="400" fill="#f2f2f6"/>'+veins()) }, laid=new Set();
// pr = עמוד בתוך חדר במפה
const pr=x=>x.replace('class="pl"','class="fig pr"'), two=(x,mid)=>pr(x)+mid+pr(x);
DC.addFigure('kobold',kobold,'0 4 200 224','22 14 150 150'); DC.addFigure('armor',armor,'0 6 240 288','70 -10 110 110',1); DC.addFigure('fanatic',fanatic,'0 10 220 281','58 10 104 104',1);
DC.addFigure('harpy',harpy,'0 0 300 300','82 12 136 136'); DC.addFigure('wyrmling',wyrmling,'0 0 280 260','70 5 140 140');
DC.addFigure('cube',()=>engulf(),'10 26 236 246','20 34 220 220'); DC.addFigure('cubelet',cubelet,'10 26 236 246','20 34 220 220');
DC.j2art={ dragon:A3, props:{ barrel, fence:pil.pen, column:pil.temple, spike:pil.tunnel, egg:pil.lair, rock }, engulf, goo, floor(k){ if(laid.has(k)||!FLOOR[k]) return; laid.add(k); document.documentElement.style.setProperty('--tex-'+k,FLOOR[k]()); },
  // hero = ציור הגיבור, בחדר של הקרב הבא
  rooms:{ pen:hero=>(hero||pr(barrel()))+kobold()+camp()+pr(barrel()), wood:hero=>hero+kobold()+kobold(), temple:hero=>two(pil.temple(),hero+armor()+fanatic()), tunnel:hero=>engulf()+hero, lair:hero=>hero?hero+harpy()+wyrmling():two(pil.lair(),harpy()+wyrmling()), peak:hero=>hero?hero+A3():two(pil.lair(),A3()) } };
})();
