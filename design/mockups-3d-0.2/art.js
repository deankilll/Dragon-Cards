// Vector art for the three design directions. Everything is generated SVG, no external images.
let _s=7; const R=()=>{_s=(_s*16807)%2147483647;return _s/2147483647}; const seed=n=>{_s=n*7919+13};
const rr=(a,b)=>a+R()*(b-a), pick=a=>a[Math.floor(R()*a.length)];
let _id=0; const uid=p=>p+(++_id);
const hsl=(h,s,l)=>`hsl(${((h%360)+360)%360} ${s}% ${l}%)`;

// ---------- Characters: parts in a 200x300 box, back to front. t = material ----------
const WIZ=[ // faces left
 ['staff','M157 296 L163 296 L171 78 L165 78Z'],
 ['staff','M168 84 C148 74 142 50 156 34 C150 54 158 68 169 70 C182 66 188 50 180 32 C196 48 190 76 168 84Z'],
 ['gem','M169 34 L179 50 L169 64 L159 50Z'],
 ['cloak','M112 116 C140 114 150 126 158 150 C168 196 178 240 188 288 L132 292Z'],
 ['robe','M90 120 C108 110 130 114 138 130 C148 170 154 220 160 292 L58 292 C72 250 80 210 84 172Z'],
 ['trim','M66 262 L157 262 L160 292 L58 292Z'],
 ['belt','M84 178 L144 174 L146 186 L83 191Z'],
 ['sleeve2','M126 124 C148 134 166 146 172 164 L154 182 C138 174 126 164 118 150Z'],
 ['skin','M160 158 L176 156 L178 170 L164 174Z'],
 ['skin','M78 88 L74 98 L62 109 L74 112 L78 124 L112 124 L116 86Z'],
 ['beard','M75 110 C84 116 92 112 98 100 L114 98 C118 124 108 144 94 160 C82 176 70 186 56 192 C66 166 72 140 75 110Z'],
 ['sleeve','M104 124 C86 128 62 132 40 126 L24 148 C30 168 44 184 62 196 C72 180 96 168 116 158 C120 146 116 132 104 124Z'],
 ['skin','M40 126 L26 116 L12 114 L8 121 L18 125 L10 132 L20 135 L16 142 L28 144 L34 140Z'],
 ['hat','M70 86 C78 58 88 38 104 22 C116 8 138 2 156 16 C142 16 130 24 128 36 C126 54 130 70 134 84Z'],
 ['hatband','M73 76 L131 72 L134 84 L70 88Z'],
 ['hat','M38 94 C62 78 124 68 160 74 C146 90 82 104 38 94Z'],
];
const FTR=[ // faces right
 ['cape','M92 86 C64 100 44 160 14 246 L32 240 L38 264 L58 248 L68 272 L84 246 L104 190Z'],
 ['leg2','M78 186 L110 184 L96 232 L70 230Z'],['greave2','M70 230 L96 232 L80 274 L90 291 L48 291 L58 274Z'],
 ['leg','M100 184 L136 184 L152 226 L126 232Z'],['greave','M126 232 L152 226 L152 272 L174 291 L128 291Z'],
 ['tasset','M80 150 L132 150 L142 194 L110 186 L74 196Z'],
 ['plate','M76 92 C94 84 118 84 132 94 C140 114 138 134 132 154 L82 154 C72 132 70 112 76 92Z'],
 ['belt','M80 148 L133 148 L134 158 L80 158Z'],
 ['blade','M160 76 L188 6 L198 0 L198 12 L170 80Z'],
 ['hilt','M148 72 L182 86 L179 93 L145 79Z'],['hilt','M158 84 L166 87 L158 106 L150 103Z'],
 ['arm','M112 92 L130 90 L146 104 L154 92 L166 98 L154 124 L136 124Z'],
 ['paul','M100 92 C108 76 136 78 142 100 C132 112 114 112 100 92Z'],
 ['plume','M94 32 C80 2 42 2 24 30 C38 26 44 34 38 46 C34 58 38 66 32 76 C50 70 56 54 66 48 C78 42 88 44 98 44Z'],
 ['helm','M84 78 C78 48 86 24 106 22 C126 22 132 42 132 60 L126 82 L108 92Z'],
 ['visor','M106 50 L133 50 L133 57 L112 57 L112 82 L107 82Z'],
 ['shield','M118 134 C136 134 156 130 172 120 C184 152 178 190 156 214 C130 198 116 168 118 134Z'],
 ['emblem','M147 142 L155 160 L170 160 L158 172 L162 190 L148 180 L135 192 L138 173 L126 163 L141 161Z'],
];
const CHAR={wiz:WIZ,ftr:FTR};

// ---------- shared helpers ----------
function voronoi(pts,x0,y0,x1,y1){const D=d3.Delaunay.from(pts);const v=D.voronoi([x0,y0,x1,y1]);return pts.map((p,i)=>({p,poly:v.cellPolygon(i)})).filter(o=>o.poly)}
const P=poly=>'M'+poly.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z';
// tapered engraving stroke
const wedge=(x1,y1,x2,y2,w)=>{const a=Math.atan2(y2-y1,x2-x1)+Math.PI/2,c=Math.cos(a)*w/2,s=Math.sin(a)*w/2;return `M${(x1+c).toFixed(1)} ${(y1+s).toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}L${(x1-c).toFixed(1)} ${(y1-s).toFixed(1)}Z`};
const hex=(cx,cy,r,rot=0)=>[...Array(6)].map((_,i)=>[cx+r*Math.cos(rot+Math.PI/6+i*Math.PI/3),cy+r*Math.sin(rot+Math.PI/6+i*Math.PI/3)]);
function flame(cx,cy,r,n,j,s){seed(s);let d='';for(let i=0;i<=n;i++){const a=i/n*2*Math.PI,b=(i+.5)/n*2*Math.PI,r2=r*rr(1+j*.4,1+j);const p=(q,t)=>`${(cx+q*Math.cos(t)).toFixed(1)} ${(cy+q*Math.sin(t)).toFixed(1)}`;
 d+=i?`Q${p(r*.96,a-.12/n*6)} ${p(r,a)}`:`M${p(r,a)}`;if(i<n)d+=`Q${p(r*1.1,b-.1)} ${p(r2,b+.16)}`}return d+'Z'}

// d20 as 2D facets: outer hexagon, front triangle and its neighbours
function d20(cx,cy,r,fill,line,lw){const o=hex(cx,cy,r),t=[-90,30,150].map(a=>[cx+r*.62*Math.cos(a*Math.PI/180),cy+r*.62*Math.sin(a*Math.PI/180)]);
 // hex vertex order from hex(): 30,90,150,210,270,330
 const [A,B,C,Dd,E,F]=o,[T,Rr,L]=t;const faces=[[T,Rr,L],[E,F,T],[F,Rr,T],[F,A,Rr],[A,B,Rr],[B,L,Rr],[B,C,L],[C,Dd,L],[Dd,T,L],[Dd,E,T]];
 return faces.map((f,i)=>`<path d="${P(f)}" fill="${fill(i)}" stroke="${line}" stroke-width="${lw}" stroke-linejoin="round"/>`).join('')}

const T={}; // themes
// ============================================================ A: shadow theatre
T.a={
 defs:`<filter id="blurA"><feGaussianBlur stdDeviation="6"/></filter><filter id="blurA2"><feGaussianBlur stdDeviation="1.1"/></filter>`,
 fig(kind,tint='#1b0a12'){const cut='#ffcf7a';let s='';
  for(const[t,d]of CHAR[kind]){ if(t==='visor'||t==='emblem'||t==='gem')s+=`<path d="${d}" fill="${t==='gem'?'#ff7a3c':cut}"/>`;
   else s+=`<path d="${d}" fill="${tint}" stroke="${tint}" stroke-width="1"/>`}
  const L=(d,w=2)=>`<path d="${d}" fill="none" stroke="${cut}" stroke-width="${w}" stroke-linecap="round" opacity=".92"/>`;
  if(kind==='wiz'){s+=L('M82 88C84 74 90 58 100 46')+L('M116 78C116 62 116 48 120 34')+L('M83 100h7',2.6)+L('M84 134C82 148 76 162 68 176',1.6)+L('M95 128C94 142 88 154 80 164',1.6)+L('M42 134C44 154 52 168 62 184')+L('M58 138C60 152 66 162 74 172')+L('M76 138C78 148 82 154 88 160')+L('M86 182L143 178',2.4)+L('M94 200C90 224 84 240 80 254')+L('M112 200C112 224 110 240 110 254')+L('M130 200C134 224 138 240 140 254')+L('M64 264L156 264',2.4);
   for(let i=0;i<6;i++)s+=`<path d="M${72+i*15} 270l5 8l-5 8l-5-8z" fill="${cut}"/>`; s+=`<circle cx="108" cy="140" r="3.4" fill="${cut}"/>`}
  else{s+=L('M84 98C64 130 48 180 38 236')+L('M90 112C76 150 66 196 62 236')+L('M52 18C46 24 48 32 48 42')+L('M70 16C62 26 60 36 58 46')+L('M106 100C104 120 104 134 106 144')+L('M86 104C82 120 84 134 88 144')+L('M96 160L90 186')+L('M112 160L114 182')+L('M124 160L132 186')+L('M108 98C116 106 130 106 138 100')+L('M126 142C142 142 156 138 168 130C174 156 170 184 154 204C136 190 126 170 126 142Z',1.8)+L('M104 26C96 36 94 50 96 70')+L('M130 236L150 231')+L('M74 236L94 237')+L('M176 60L192 18',1.4);
   for(const[x,y]of[[122,96],[118,190],[92,192]])s+=`<circle cx="${x}" cy="${y}" r="3.2" fill="${cut}"/>`}
  return s},
 rods(kind){const r=kind==='wiz'?[[108,140,122,420],[22,128,40,420]]:[[106,130,96,420],[160,104,176,420]];return r.map(a=>`<path d="M${a[0]} ${a[1]}L${a[2]} ${a[3]}" stroke="#1b0a12" stroke-width="2.6"/>`).join('')},
 arena(W,H,cols,fs,floor){seed(3);const cx=W/2,cy=H*.46;let s=`<defs><radialGradient id="ga" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${Math.max(W*.62,H*.8)}"><stop offset="0" stop-color="#fff3c4"/><stop offset=".2" stop-color="#ffd27a"/><stop offset=".45" stop-color="#f3934a"/><stop offset=".72" stop-color="#b0404a"/><stop offset="1" stop-color="#4a1838"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#ga)"/>`;
  s+=`<circle cx="${cx}" cy="${cy}" r="${H*.23}" fill="#fff6d6" opacity=".8"/>`;
  const ridge=(y,a,c,k,o=1)=>{let d=`M0 ${H}L0 ${y}`;for(let x=0;x<=W+30;x+=rr(14,34))d+=`L${x.toFixed(0)} ${(y-Math.abs(Math.sin(x/W*3.1*k+k))*a-rr(0,a*.28)).toFixed(0)}`;return `<path d="${d}L${W} ${H}Z" fill="${c}" opacity="${o}"/>`};
  s+=ridge(H*.62,H*.22,'#e98549',2.1,.75)+ridge(H*.72,H*.19,'#c1543f',1.3,.85);
  // castle on the ridge
  const c=(x,y0,k,col)=>{const y=y0,yb=y0+H*.15,b=(X,Y,w,h)=>`<path d="M${x+X*k} ${yb}V${y-Y*k-h*k}`+[...Array(3)].map((_,i)=>`h${w*k/5}v${4*k}h${w*k/5}v${-4*k}`).slice(0,2).join('')+`h${w*k/5}V${yb}Z" fill="${col}"/>`;const sp=(X,Y,w,h)=>`<path d="M${x+(X-w*.7)*k} ${y-Y*k}L${x+X*k} ${y-(Y+h)*k}L${x+(X+w*.7)*k} ${y-Y*k}Z M${x+(X-w/2)*k} ${yb}V${y-Y*k}h${w*k}V${yb}Z" fill="${col}"/>`;return b(0,20,50,18)+sp(6,58,16,30)+sp(44,72,14,36)+sp(26,44,12,24)};
  s+=c(W*.5-26*H/330,H*.7,H/330*1.05,'#8f3440');
  s+=ridge(H*.86,H*.1,'#7a2a3c',4.3)+`<path d="M0 ${floor}L${W} ${floor}L${W} ${H}L0 ${H}Z" fill="#2a0f1c"/>`;
  // trees framing
  const tree=(x,k,m)=>{let d='';const g=(X,Y,a,l,w,n)=>{const X2=X+Math.cos(a)*l,Y2=Y+Math.sin(a)*l;d+=`<path d="M${X.toFixed(1)} ${Y.toFixed(1)}Q${((X+X2)/2+rr(-3,3)*k).toFixed(1)} ${((Y+Y2)/2+rr(-3,3)*k).toFixed(1)} ${X2.toFixed(1)} ${Y2.toFixed(1)}" stroke="#34121f" stroke-width="${w.toFixed(1)}" stroke-linecap="round" fill="none"/>`;if(n)for(let i=0;i<(n>3?2:3);i++)g(X2,Y2,a+rr(-.75,.75)+m*.1,l*rr(.66,.84),w*.64,n-1);else for(let i=0;i<3;i++)d+=`<ellipse cx="${X2+rr(-5,5)*k}" cy="${Y2+rr(-5,5)*k}" rx="${rr(2.4,5)*k}" ry="${1.7*k}" transform="rotate(${rr(0,180)} ${X2} ${Y2})" fill="#34121f"/>`};g(x,floor+4,-Math.PI/2+m*.14,H*.17,10*k,4);return d};
  const big=W>800;s+=tree(W*.02,H/420,1);
  s+=this.marks(W,H,cols,floor);
  return s},
 marks(W,H,cols,fl){return cols.map((x,i)=>{const w=W/cols.length*.4;return `<ellipse cx="${x}" cy="${fl+6}" rx="${w}" ry="7" fill="#f3934a" opacity="${i==1||i==3?.85:.28}"/>`}).join('')},
 front(W,H){ // proscenium curtain
  const n=W>800?3:2,w=W>800?28:8;let s='';for(const side of[0,1])for(let i=0;i<n;i++){const x=side?W-i*w:i*w,k=side?-1:1;s+=`<path d="M${x} 0h${k*w}C${x+k*w*1.3} ${H*.4} ${x+k*w*.6} ${H*.7} ${x+k*w*(1-.12*i)} ${H}H${x}Z" fill="${i%2?'#7c1f38':'#5d1430'}"/>`}
  const m=W>800?16:8,sw=W/m;for(let i=0;i<m;i++)s+=`<path d="M${i*sw} 0h${sw}v${H*.045}q${-sw/2} ${H*.07} ${-sw} 0z" fill="${i%2?'#7c1f38':'#5d1430'}"/><circle cx="${i*sw+sw/2}" cy="${H*.045+H*.035+2}" r="2.6" fill="#ffcf7a"/>`;return s},
 die:(cx,cy,r)=>d20(cx,cy,r,i=>['#ffe9ae','#f7b65c','#e08a3c','#b4552f','#8f3b2c','#c4662f','#8f3b2c','#b4552f','#e08a3c','#f7b65c'][i],'#1b0a12',Math.max(1.6,r/18)),
 dieInk:'#1b0a12',
 art(k,W,H){seed(k.length+W);const bg=(a,b,c)=>{const g=uid('g');return `<defs><radialGradient id="${g}" cx=".5" cy=".46" r=".75"><stop offset="0" stop-color="${a}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient></defs><rect width="${W}" height="${H}" fill="url(#${g})"/>`},I='#1b0a12',cx=W/2,cy=H*.46,m=Math.min(W,H);
  const ground=`<path d="M0 ${H*.86}Q${cx} ${H*.78} ${W} ${H*.86}V${H}H0Z" fill="${I}"/>`;
  if(k==='fireball'){const r=m*.24;let s=bg('#fff6d0','#ff9a3c','#7a1f34');for(let i=0;i<3;i++)s+=`<path d="${flame(cx,cy,r*(1.75-i*.42),15-i*2,.55,4+i)}" fill="${['#d9482e','#ff8a34','#ffc95c'][i]}" opacity="${.8+i*.1}"/>`;s+=`<circle cx="${cx}" cy="${cy}" r="${r*.62}" fill="#fff8dc"/>`;
   for(let i=0;i<34;i++){const a=rr(0,6.28),q=rr(r*1.7,m*.75);s+=`<circle cx="${cx+q*Math.cos(a)}" cy="${cy+q*Math.sin(a)*.8}" r="${rr(.006,.014)*m}" fill="#ffe29a"/>`}
   s+=ground+`<g transform="translate(${W*.03} ${H*.86-m*.36}) scale(${m*.0012})">${this.fig('ftr',I)}</g><g transform="translate(${W*.97-m*.24} ${H*.86-m*.355}) scale(${m*.0012})">${this.fig('wiz',I)}</g>`;return s}
  return icons(k,W,H,{bg:bg(...({magic:['#fff0f6','#d97ab0','#4a1838'],shield:['#fff6d0','#e9b45a','#6b2a3a'],misty:['#e8fff6','#6fbfae','#1d3a4a'],cone:['#f0fbff','#86b6d8','#27305a']}[k])),main:I,lite:'#fff3c4',mid:'#5d1430',ground,sw:0})},
};
// ============================================================ B: stained glass
const HUE={staff:[32,45,34],gem:[18,95,58],cloak:[268,45,34],robe:[222,68,44],trim:[44,88,55],belt:[44,90,58],sleeve2:[232,60,36],sleeve:[214,74,52],skin:[28,70,74],beard:[205,30,86],hat:[258,58,46],hatband:[46,92,58],
 cape:[354,74,42],plume:[354,82,50],leg:[205,16,58],leg2:[208,18,42],greave:[200,18,68],greave2:[206,16,50],tasset:[14,55,42],plate:[200,22,72],blade:[190,40,88],hilt:[44,85,54],arm:[204,16,62],paul:[198,24,80],helm:[200,20,76],visor:[240,40,12],shield:[354,76,46],emblem:[46,95,62]};
const LEAD='#0c0d14';
T.b={
 defs:`<filter id="blurB"><feGaussianBlur stdDeviation="9"/></filter><filter id="glass" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.6 0 0 0 -.72"/></filter>`,
 facet(d,h,s,l,n,x0,y0,x1,y1,lw,clipD){const c=uid('c');const pts=[...Array(n)].map(()=>[rr(x0,x1),rr(y0,y1)]);return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">`+voronoi(pts,x0,y0,x1,y1).map(o=>`<path d="${P(o.poly)}" fill="${hsl(h+rr(-9,9),s,Math.min(95,l+rr(-8,9)))}" stroke="${LEAD}" stroke-width="${lw}"/>`).join('')+'</g>'},
 fig(kind,k=1){seed(kind==='wiz'?11:5);let s='';for(const[t,d]of CHAR[kind]){const n=d.match(/-?[\d.]+/g).map(Number);const xs=[],ys=[];for(let i=0;i<n.length-1;i+=2){xs.push(n[i]);ys.push(n[i+1])}const a=[Math.min(...xs)-2,Math.min(...ys)-2,Math.max(...xs)+2,Math.max(...ys)+2];const ar=(a[2]-a[0])*(a[3]-a[1]);const[h,sa,l]=HUE[t];const q=['visor','emblem','gem','hilt','blade','skin','belt','hatband'].includes(t)?(ar>1500?2:1):Math.max(2,Math.min(8,Math.round(ar/1300)));
   s+=this.facet(d,h,sa,l,q,...a,1.6)+`<path d="${d}" fill="none" stroke="${LEAD}" stroke-width="3.2" stroke-linejoin="round"/>`}
  if(kind==='wiz')s+=`<path d="M80 100h8" stroke="${LEAD}" stroke-width="3.4" stroke-linecap="round"/>`;return s},
 rods:()=>'',
 polar(cx,cy,rmax,ring0,col,lw,x=0,y=0){let s='',r0=0;let r1=ring0,i=0;while(r0<rmax){const n=Math.max(8,Math.round(8+i*5)),off=R();for(let j=0;j<n;j++){const a0=(j+off)/n*6.2832,a1=(j+1+off)/n*6.2832,jr=()=>1+rr(-.05,.05);const p=(r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];const am=(a0+a1)/2;if(i===0){s+=`<path d="${P([[cx,cy],p(r1,a0),p(r1*1.03,am),p(r1,a1)])}" fill="${col(0,am)}" stroke="${LEAD}" stroke-width="${lw}"/>`}else s+=`<path d="${P([p(r0,a0),p(r1,a0),p(r1*1.02,am),p(r1,a1),p(r0,a1),p(r0*1.02,am)])}" fill="${col(r0/rmax,am)}" stroke="${LEAD}" stroke-width="${lw}"/>`}r0=r1;r1=r1*1.28+ring0*.3;i++}return s},
 arena(W,H,cols,fs,floor){seed(9);const big=W>800;let s=`<rect width="${W}" height="${H}" fill="#12121c"/>`;const cw=W/cols.length,g=big?12:5;
  const arch=i=>{const x0=i*cw+g*.75,x1=(i+1)*cw-g*.75,m=(x0+x1)/2,sp=H*(big?.36:.3),t=(i==1||i==2)?H*.02:H*(big?.235:.1);return `M${x0} ${H-6}V${sp+t}Q${x0} ${t+H*.1} ${m} ${t}Q${x1} ${t+H*.1} ${x1} ${sp+t}V${H-6}Z`};
  const c=uid('c');s+=`<clipPath id="${c}">${cols.map((_,i)=>`<path d="${arch(i)}"/>`).join('')}</clipPath><g clip-path="url(#${c})">`;
  const cx=W/2,cy=H*.4,rm=Math.hypot(W/2,H*.65);
  s+=this.polar(cx,cy,rm,big?44:26,(q,a)=>{const left=Math.cos(a)<0;if(q<.06)return hsl(48+rr(-4,4),95,rr(74,86));if(q<.2)return hsl(38+rr(-8,8),92,rr(58,70));if(q<.36)return hsl(left?16+rr(-10,8):322+rr(-10,14),72,rr(48,60));return left?hsl(348+rr(-14,10)-q*18,62-q*10,rr(30,46)-q*12):hsl(222+rr(-18,18)+q*14,66-q*8,rr(36,54)-q*14)},big?2.6:2);
  // floor tiles
  const rows=3;for(let r=0;r<rows;r++){const y0=floor+(H-floor)*r/rows,y1=floor+(H-floor)*(r+1)/rows,n=(big?20:10);for(let j=-1;j<n+1;j++){const o=(r%2)*.5,k0=1+.14*r,k1=1+.14*(r+1),X=(j+o)/n-.5,X2=(j+1+o)/n-.5;s+=`<path d="${P([[cx+X*W*k0,y0],[cx+X2*W*k0,y0],[cx+X2*W*k1,y1],[cx+X*W*k1,y1]])}" fill="${hsl(168+rr(-14,20),48,rr(20,34))}" stroke="${LEAD}" stroke-width="2.4"/>`}}
  s+=`</g>`;s+=cols.map((_,i)=>`<path d="${arch(i)}" fill="none" stroke="#3a3a4c" stroke-width="${big?7:4}"/><path d="${arch(i)}" fill="none" stroke="${(i==1||i==3)?'#ffd267':'#0c0d14'}" stroke-width="${big?2.4:1.8}"/>`).join('');
  return s},
 front:(W,H)=>`<rect width="${W}" height="${H}" filter="url(#glass)" opacity=".16" style="mix-blend-mode:soft-light"/>`,
 die:(cx,cy,r)=>{seed(2);return d20(cx,cy,r,i=>i?hsl(172+rr(-14,24),70,rr(34,58)):'hsl(166 70% 84%)',LEAD,Math.max(2,r/12))},dieInk:'#0c0d14',
 art(k,W,H){seed(k.length+3);const m=Math.min(W,H),cx=W/2,cy=H*.45,lw=Math.max(1.1,m/110),rm=Math.hypot(W,H)*.6;
  if(k==='fireball'){let s=this.polar(cx,cy,rm,m*.09,(q)=>q<.1?hsl(50,100,rr(84,93)):q<.3?hsl(44+rr(-5,5),98,rr(60,72)):q<.52?hsl(24+rr(-8,8),94,rr(50,60)):hsl(q>.7?258+rr(-16,16):350+rr(-12,12),58,q>.7?rr(22,34):rr(32,44)),lw);
    for(let i=0;i<2;i++)s+=`<path d="${flame(cx,cy,m*(.34-.13*i),13-i*2,.5,6+i)}" fill="${['#ff5a1f','#ffd34d'][i]}" fill-opacity="${.38+.2*i}" stroke="${LEAD}" stroke-width="${lw*1.6}"/>`;
    s+=`<path d="M0 ${H*.88}Q${cx} ${H*.8} ${W} ${H*.88}V${H}H0Z" fill="hsl(170 45% 24%)" stroke="${LEAD}" stroke-width="${lw*2}"/>`;
    return s+`<g transform="translate(${W*.02} ${H*.89-m*.42}) scale(${m*.0014})">${this.fig('ftr')}</g><g transform="translate(${W*.98-m*.28} ${H*.89-m*.415}) scale(${m*.0014})">${this.fig('wiz')}</g>`}
  const h={magic:[300,46],shield:[205,46],misty:[165,250],cone:[200,225]}[k];
  const bg=this.polar(cx,cy,rm,m*.13,q=>hsl((q<.3?h[1]:h[0])+rr(-12,12),q<.3?80:58,(q<.12?82:q<.3?62:40)-q*18+rr(-6,6)),lw);
  return icons(k,W,H,{bg,main:{magic:'#ff5fa8',shield:'#ffd267',misty:'#8affe0',cone:'#c9f1ff'}[k],lite:'#fff',mid:{magic:'#ffd267',shield:'#3f8fff',misty:'#6a4fd8',cone:'#5aa6ff'}[k],ground:'',sw:lw*2,line:LEAD})},
};
// ============================================================ C: chiaroscuro woodcut
const INK='#15201f',TONE='#7fa08f',CREAM='#f3ecd6',VERM='#e0452b',DEEP='#3f655c';
T.c={
 defs:`<filter id="rough" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="8"/><feDisplacementMap in="SourceGraphic" scale="2.6"/></filter><filter id="grain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .95  0 0 0 0 .92  0 0 0 0 .84  0 0 0 9 -5.4"/></filter>`,
 mat:{staff:['ink'],gem:['verm'],cloak:['ink',70],robe:['tone',82,INK],trim:['cream'],belt:['verm'],sleeve2:['ink',40],sleeve:['cream',60,INK],skin:['cream'],beard:['cream',112,INK],hat:['ink',64],hatband:['verm'],cape:['verm',112,INK],plume:['verm',20,INK],leg:['tone',80,INK],leg2:['ink',80],greave:['cream',88,INK],greave2:['ink',88],tasset:['ink',85],plate:['cream',78,INK],blade:['cream'],hilt:['ink'],arm:['cream',20,INK],paul:['cream',10,INK],helm:['cream',84,INK],visor:['ink'],shield:['ink',65],emblem:['cream']},
 col:{ink:INK,verm:VERM,cream:CREAM,tone:TONE},
 hatch(x0,y0,x1,y1,deg,gap,w,color,from=.0){const a=deg*Math.PI/180,cx=(x0+x1)/2,cy=(y0+y1)/2,L=Math.hypot(x1-x0,y1-y0)/2+4;let d='';const px=Math.cos(a+Math.PI/2),py=Math.sin(a+Math.PI/2);for(let t=-L;t<L;t+=gap){const bx=cx+px*t,by=cy+py*t,l1=rr(.5,1)*L,l2=rr(-.1,.55)*L;d+=wedge(bx+Math.cos(a)*l1,by+Math.sin(a)*l1,bx-Math.cos(a)*l2,by-Math.sin(a)*l2,w*rr(.8,1.2))}return `<path d="${d}" fill="${color}"/>`},
 fig(kind){seed(kind==='wiz'?21:15);let s='';for(const[t,d]of CHAR[kind]){const m=this.mat[t],n=d.match(/-?[\d.]+/g).map(Number),xs=n.filter((_,i)=>!(i%2)),ys=n.filter((_,i)=>i%2),b=[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)],c=uid('c');
   s+=`<path d="${d}" fill="${this.col[m[0]]}"/>`;if(m[1]!=null)s+=`<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${this.hatch(...b,m[1],m[2]?7:9,m[2]?4.4:2.6,m[2]||(m[0]==='ink'?TONE:CREAM))}</g>`;
   s+=`<path d="${d}" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`}
  if(kind==='wiz')s+=`<path d="M79 100h9" stroke="${INK}" stroke-width="4"/>`;return s},
 rods:()=>'',
 arena(W,H,cols,fs,floor){seed(5);const big=W>800,cx=W/2,cy=H*.4;let s=`<rect width="${W}" height="${H}" fill="${TONE}"/>`;
  // radiating carved sky
  let d='',e='';const n=big?150:92,rm=Math.hypot(W,H)*.62;for(let i=0;i<n;i++){const a=i/n*6.2832,r0=H*rr(.27,.34),k=i%2;const x=Math.cos(a),y=Math.sin(a);if(k)d+=wedge(cx+x*rm,cy+y*rm,cx+x*r0,cy+y*r0,rm*6.28/n*1.15);else e+=wedge(cx+x*H*.25,cy+y*H*.25,cx+x*H*rr(.5,.95),cy+y*H*rr(.5,.95),H*.02)}
  s+=`<path d="${d}" fill="${INK}"/><path d="${e}" fill="${CREAM}"/><circle cx="${cx}" cy="${cy}" r="${H*.225}" fill="${INK}"/><circle cx="${cx}" cy="${cy}" r="${H*.212}" fill="${CREAM}"/>`;
  // clouds
  const cloud=(x,y,k)=>{let q=`<g transform="translate(${x} ${y}) scale(${k})">`;const D='M-70 20C-90 6-70-14-50-8C-46-32-10-36-2-16C16-34 46-22 44-4C66-10 80 12 62 20Z';q+=`<path d="${D}" fill="${CREAM}" stroke="${INK}" stroke-width="5"/>`;for(let i=0;i<9;i++)q+=`<path d="${wedge(-60+i*14,19,-52+i*14,19-rr(8,20),4)}" fill="${INK}"/>`;return q+'</g>'};
  s+=cloud(W*.14,H*(big?.2:.13),H/520)+cloud(W*.86,H*(big?.16:.1),H/470)+(big?cloud(W*.29,H*.34,H/800)+cloud(W*.73,H*.36,H/760):'');
  // hills with contour hatching
  const hill=(y,a,k,f,h,ang)=>{let p=`M0 ${H}L0 ${y}`;for(let x=0;x<=W;x+=W/24)p+=`L${x.toFixed(1)} ${(y-a*Math.abs(Math.sin(x/W*k+k))).toFixed(1)}`;p+=`L${W} ${H}Z`;const c=uid('c');return `<path d="${p}" fill="${f}" stroke="${INK}" stroke-width="4"/><clipPath id="${c}"><path d="${p}"/></clipPath><g clip-path="url(#${c})">${this.hatch(0,y-a,W,H,ang,big?13:9,big?7:5,h)}</g>`};
  s+=hill(H*.72,H*.16,5.2,DEEP,INK,62)+hill(H*.8,H*.1,7.7,CREAM,INK,118);
  s+=`<rect y="${floor}" width="${W}" height="${H-floor}" fill="${INK}"/>`;let q='';for(let i=0;i<(big?90:40);i++){const x=rr(0,W),y=rr(floor+8,H-4);q+=wedge(x,y,x+rr(20,70),y+rr(-1,1),rr(1.6,3.6))}s+=`<path d="${q}" fill="${DEEP}"/>`;
  s+=cols.map((x,i)=>{const w=W/cols.length*.4,on=i==1||i==3;return `<path d="M${x-w} ${floor+9}L${x} ${floor}L${x+w} ${floor+9}L${x} ${floor+18}Z" fill="${on?VERM:'none'}" stroke="${on?CREAM:TONE}" stroke-width="2"/>`}).join('');return s},
 front:(W,H)=>`<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".22"/><rect x="4" y="4" width="${W-8}" height="${H-8}" fill="none" stroke="${INK}" stroke-width="8"/><rect x="11" y="11" width="${W-22}" height="${H-22}" fill="none" stroke="${CREAM}" stroke-width="2"/>`,
 die:(cx,cy,r)=>d20(cx,cy,r,i=>[CREAM,TONE,VERM,INK,VERM,DEEP,INK,TONE,INK,CREAM][i],INK,Math.max(2,r/11)),dieInk:INK,
 art(k,W,H){seed(k.length+8);const m=Math.min(W,H),cx=W/2,cy=H*.45,rm=Math.hypot(W,H)*.62;const rays=(n,bg,c1,r0,w)=>{let d='';for(let i=0;i<n;i++){const a=(i+rr(-.2,.2))/n*6.2832;d+=wedge(cx+Math.cos(a)*rm,cy+Math.sin(a)*rm,cx+Math.cos(a)*r0*rr(.9,1.2),cy+Math.sin(a)*r0*rr(.9,1.2),rm*6.28/n*w)}return `<rect width="${W}" height="${H}" fill="${bg}"/><path d="${d}" fill="${c1}"/>`};
  if(k==='fireball'){let s=rays(64,TONE,INK,m*.36,.78)+`<path d="${flame(cx,cy,m*.33,15,.5,3)}" fill="${VERM}" stroke="${INK}" stroke-width="${m*.016}"/>`;let d='';for(let i=0;i<44;i++){const a=i/44*6.2832;d+=wedge(cx+Math.cos(a)*m*.2,cy+Math.sin(a)*m*.2,cx+Math.cos(a+.12)*m*rr(.29,.37),cy+Math.sin(a+.12)*m*rr(.29,.37),m*.014)}
   s+=`<path d="${d}" fill="${INK}"/><path d="${flame(cx,cy,m*.19,11,.45,5)}" fill="${CREAM}" stroke="${INK}" stroke-width="${m*.014}"/><circle cx="${cx}" cy="${cy}" r="${m*.09}" fill="none" stroke="${INK}" stroke-width="${m*.01}"/>`;
   s+=`<path d="M0 ${H*.88}Q${cx} ${H*.8} ${W} ${H*.88}V${H}H0Z" fill="${INK}"/>`;return s+`<g transform="translate(${W*.02} ${H*.89-m*.42}) scale(${m*.0014})">${this.fig('ftr')}</g><g transform="translate(${W*.98-m*.28} ${H*.89-m*.415}) scale(${m*.0014})">${this.fig('wiz')}</g>`}
  const f={magic:[INK,DEEP],shield:[TONE,INK],misty:[DEEP,INK],cone:[CREAM,TONE]}[k];
  return icons(k,W,H,{bg:rays(k==='misty'?26:40,f[0],f[1],m*.2,.6),main:{magic:VERM,shield:CREAM,misty:CREAM,cone:INK}[k],lite:CREAM,mid:{magic:CREAM,shield:VERM,misty:VERM,cone:VERM}[k],ground:'',sw:m*.02,line:INK})},
};
// small-card illustrations, shared shapes painted with each direction's palette
function icons(k,W,H,o){const m=Math.min(W,H),cx=W/2,cy=H*.46,st=o.st?o.st:o.sw?`stroke="${o.line}" stroke-width="${o.sw.toFixed(1)}" stroke-linejoin="round"`:'';let s=o.bg;const p=(d,f,x='')=>`<path d="${d}" fill="${f}" ${st} ${x}/>`;
 if(k==='magic'){for(const[i,y]of[[0,-.24],[1,0],[2,.24]]){const Y=cy+y*m,x=cx-m*(.3-.1*(i==1));s+=p(`M${x} ${Y}l${m*.2} ${-m*.075}q${m*.02} ${m*.04} ${m*.02} ${m*.05}q${m*.25} ${-m*.03} ${m*.42} ${m*.025}q${-m*.17} ${m*.055} ${-m*.42} ${m*.025}q0 ${m*.03} ${-m*.02} ${m*.05}z`,i==1?o.mid:o.main)}}
 if(k==='shield'){s+=p(`M${cx} ${cy-m*.36}C${cx+m*.12} ${cy-m*.26} ${cx+m*.24} ${cy-m*.24} ${cx+m*.3} ${cy-m*.24}C${cx+m*.32} ${cy+m*.08} ${cx+m*.18} ${cy+m*.28} ${cx} ${cy+m*.38}C${cx-m*.18} ${cy+m*.28} ${cx-m*.32} ${cy+m*.08} ${cx-m*.3} ${cy-m*.24}C${cx-m*.24} ${cy-m*.24} ${cx-m*.12} ${cy-m*.26} ${cx} ${cy-m*.36}Z`,o.main);s+=p(P(hex(cx,cy,m*.17,Math.PI/6)),o.mid)+p(`M${cx} ${cy-m*.1}l${m*.03} ${m*.07}l${m*.07} ${m*.03}l${-m*.07} ${m*.03}l${-m*.03} ${m*.07}l${-m*.03} ${-m*.07}l${-m*.07} ${-m*.03}l${m*.07} ${-m*.03}z`,o.lite)}
 if(k==='misty'){for(let i=0;i<3;i++){const r=m*(.36-.1*i);s+=p(`M${cx-r} ${cy}a${r} ${r} 0 1 1 ${r} ${r}a${r*.78} ${r*.78} 0 1 0 ${-r*.72} ${-r*.98}z`,[o.main,o.mid,o.lite][i],`transform="rotate(${i*118} ${cx} ${cy})"`)}}
 if(k==='cone'){const ox=cx+m*.3,oy=cy+m*.3;for(let i=0;i<5;i++){const a=(-168+i*17)*Math.PI/180+.1,l=m*[.62,.8,.9,.8,.62][i],w=m*.075;const x=ox+Math.cos(a)*l,y=oy+Math.sin(a)*l,mx=ox+Math.cos(a)*l*.62,my=oy+Math.sin(a)*l*.62,c=Math.cos(a+1.57)*w,q=Math.sin(a+1.57)*w;s+=p(P([[ox,oy],[mx+c,my+q],[x,y],[mx-c,my-q]]),i%2?o.mid:o.main)}}
 return s+o.ground}

// ============================================================ E: paper cut for the pop-up book
const PAPER={staff:'#7a4a35',gem:'#ff6b4a',cloak:'#243a63',robe:'#2f7f93',trim:'#f6bd4a',belt:'#f6bd4a',sleeve2:'#256a7c',sleeve:'#3b99ab',skin:'#f3b893',beard:'#fdf3df',hat:'#2b4777',hatband:'#f6bd4a',cape:'#d9443f',plume:'#ec5a4a',leg:'#5b7186',leg2:'#43566a',greave:'#a9bccb',greave2:'#7d93a6',tasset:'#8c3a44',plate:'#c3d2dd',blade:'#f2f6f8',hilt:'#f6bd4a',arm:'#8fa5b6',paul:'#dbe6ec',helm:'#cddae3',visor:'#22304a',shield:'#d9443f',emblem:'#f6bd4a'};
T.e={defs:`<filter id="ds" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.2" stdDeviation="2" flood-color="#0b1a33" flood-opacity=".5"/></filter>`,
 fig:kind=>CHAR[kind].map(([t,d])=>`<path d="${d}" fill="${PAPER[t]}" filter="url(#ds)"/>`).join(''),
 layers(W,H){const m=Math.min(W,H),cx=W/2,cy=H*.44,f='filter="url(#ds)"';const L=[`<rect width="${W}" height="${H}" fill="#22375a"/><path d="${flame(cx,cy,m*.46,17,.4,2)}" fill="#7d2f55" ${f}/>`,`<path d="${flame(cx,cy,m*.35,15,.45,4)}" fill="#e2483f" ${f}/>`,`<path d="${flame(cx,cy,m*.255,13,.45,5)}" fill="#ff8b3d" ${f}/>`,`<path d="${flame(cx,cy,m*.17,11,.4,6)}" fill="#ffc84f" ${f}/><circle cx="${cx}" cy="${cy}" r="${m*.105}" fill="#fff3cf" ${f}/>`];
  L.push(`<path d="M0 ${H*.84}Q${W*.3} ${H*.74} ${W*.6} ${H*.85}T${W} ${H*.82}V${H}H0Z" fill="#2f7f86" ${f}/><path d="M0 ${H*.9}Q${W*.4} ${H*.83} ${W} ${H*.91}V${H}H0Z" fill="#17475a" ${f}/><g transform="translate(${W*.02} ${H*.9-m*.42}) scale(${m*.0014})">${this.fig('ftr')}</g><g transform="translate(${W*.98-m*.28} ${H*.9-m*.415}) scale(${m*.0014})">${this.fig('wiz')}</g>`);return L},
 art(k,W,H){if(k==='fireball')return this.layers(W,H).join('');const m=Math.min(W,H),cx=W/2,cy=H*.46,f='filter="url(#ds)"',c={magic:['#7d2f55','#b9476f','#e87c93'],shield:['#22375a','#2f7f93','#6fc7b8'],misty:['#17475a','#2f7f86','#8fd6c4'],cone:['#22375a','#40699b','#9cc6e0']}[k];const bg=`<rect width="${W}" height="${H}" fill="${c[0]}"/>`+[.46,.36].map((r,i)=>`<path d="${flame(cx,cy,m*r,14-i*3,.16,3+i)}" fill="${c[i+1]}" ${f}/>`).join('');
  return icons(k,W,H,{bg,st:f,main:{magic:'#f6bd4a',shield:'#fdf3df',misty:'#fdf3df',cone:'#fdf3df'}[k],mid:{magic:'#fdf3df',shield:'#ec5a4a',misty:'#ec5a4a',cone:'#c5e3ef'}[k],lite:'#f6bd4a',ground:''})}};
Object.assign(window,{ART:T,CHARS:CHAR,PAPER_:PAPER,artSeed:seed,artHsl:hsl,artRR:rr});
