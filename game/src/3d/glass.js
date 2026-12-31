// Leaded-glass geometry. Every flat pane knows how far each of its points is from its edges, so the shader can draw
// the lead lines itself (sharp at any size, no extra triangles). Region borders are thick, facets inside a region are faint.
const HUE={staff:[32,45,34],gem:[18,95,58],cloak:[268,45,34],robe:[222,68,44],trim:[44,88,52],belt:[44,90,58],sleeve2:[232,60,36],sleeve:[214,74,52],skin:[28,70,74],beard:[208,34,80],hat:[258,58,46],hatband:[46,92,58],cape:[354,74,42],plume:[354,82,50],leg:[205,16,58],leg2:[208,18,42],greave:[200,18,68],greave2:[206,16,50],tasset:[14,55,42],plate:[203,24,65],blade:[190,40,88],hilt:[44,85,54],arm:[204,16,62],paul:[201,26,73],helm:[203,22,69],visor:[240,40,12],shield:[354,76,46],emblem:[46,95,62],
 inner:[224,55,16],eye:[196,95,74],white:[210,30,97],stoneA:[262,16,55],stoneB:[262,14,63],stoneC:[264,22,71],stoneD:[262,13,47],gold:[42,78,50],
 j0:[354,74,48],j1:[214,74,50],j2:[44,88,54],j3:[266,55,48],j4:[166,55,42]};
const LEAD='#0c0d14';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
function rng(seed){ let s=seed; return (a=0,b=1)=>{ s=(s*16807)%2147483647; return a+(s/2147483647)*(b-a); }; }

class Glass{
 constructor(seed=7){ this.R=rng(seed); this.pos=[]; this.nor=[]; this.smo=[]; this.col=[]; this.weak=[]; this.strong=[]; this.si=[]; this.sw=[]; this.part=[]; this.nPart=0; this.bone=0; this.blend=null; this.jit=1; this.glow=[]; this.g=0; }
 // start a new part: colour, bone (index), how it glows
 on(col,bone=this.bone,o={}){ this.c=col; this.bone=bone; this.blend=o.blend||null; this.jit=o.jit??1; this.g=o.glow??0; this.round=o.round??.42; this.nPart++; return this; }
 // one pane. p: 3+ points around it, kind: per edge 0 none, 1 faint, 2 thick. out: a point the pane must face away from
 pane(p,kind,out,shade){ const n=p.length, N=V(0,0,0), A=V(0,0,0), B=V(0,0,0);
  for(let i=0;i<n;i++){ const a=p[i], b=p[(i+1)%n]; N.x+=(a.y-b.y)*(a.z+b.z); N.y+=(a.z-b.z)*(a.x+b.x); N.z+=(a.x-b.x)*(a.y+b.y); }
  if(N.lengthSq()<1e-14) return; N.normalize(); const c=V(0,0,0); p.forEach(q=>c.add(q)); c.divideScalar(n);
  let ix=[...Array(n).keys()]; if(out&&A.subVectors(c,out).dot(N)<0){ N.negate(); ix.reverse(); }
  const [h,s,l]=HUE[this.c], j=this.jit, col=new THREE.Color().setHSL(((h+this.R(-6,6)*j+360)%360)/360,Math.min(1,s/100*1.04),Math.max(.03,Math.min(.95,l/100+this.R(-.045,.05)*j+(shade||0))),THREE.SRGBColorSpace);
  const dist=ix.map(k=>{ const w=[9,9,9,9], g=[9,9,9,9]; let iw=0, ig=0; for(let e=0;e<n;e++){ const kd=Array.isArray(kind)?kind[e]:kind; if(!kd) continue; const a=p[e], b=p[(e+1)%n]; A.subVectors(b,a); const L=A.length(); if(L<1e-6) continue; B.subVectors(p[k],a).cross(A); const d=B.length()/L; if(kd===2){ if(ig<4) g[ig++]=d; } else if(iw<4) w[iw++]=d; } return [w,g]; });
  for(let t=1;t<n-1;t++) for(const q of [0,t,t+1]){ const v=p[ix[q]]; this.pos.push(v.x,v.y,v.z); this.nor.push(N.x,N.y,N.z); this.col.push(col.r,col.g,col.b); this.weak.push(...dist[q][0]); this.strong.push(...dist[q][1]); this.part.push(this.nPart); this.glow.push(this.g);
   const b=this.blend&&this.blend(v); if(b){ this.si.push(b[0],b[1],0,0); this.sw.push(1-b[2],b[2],0,0); } else { this.si.push(this.bone,0,0,0); this.sw.push(1,0,0,0); } } }
 // rings: {c:[x,y,z], r:[a,b], n?:[x,y,z] axis, k?:2 thick line on this ring}. A closed tube through them
 loft(rings,n,o={}){ rings=rings.map(q=>typeof q.r==='number'?{...q,r:[q.r,q.r]}:q); const ph=o.ph??Math.PI/n, C=rings.map(q=>V(...q.c)), P=rings.map((q,i)=>{ const t=q.n?V(...q.n).normalize():C[Math.min(i+1,C.length-1)].clone().sub(C[Math.max(i-1,0)]).normalize(); let x=o.x?V(...o.x):Math.abs(t.x)>.93?V(0,0,1):V(1,0,0); x.addScaledVector(t,-x.dot(t)).normalize(); const z=x.clone().cross(t).negate(); const a=q.r[0], b=q.r[1]??q.r[0];
   return [...Array(n)].map((_,k)=>{ const g=ph+k/n*Math.PI*2, f=o.mod?o.mod(k,i,g):1; return C[i].clone().addScaledVector(x,Math.cos(g)*a*f).addScaledVector(z,Math.sin(g)*b*f); }); });
  const last=rings.length-1;
  for(let i=0;i<last;i++) for(let k=0;k<n;k++){ const m=(k+1)%n, mid=C[i].clone().lerp(C[i+1],.5), e0=rings[i].k??(i===0?2:1), e1=rings[i+1].k??(i+1===last?2:1), sd=o.side?o.side(k,i):1;
   if(o.skip&&o.skip(k,i)) continue; if(o.cols) this.c=o.cols(k,i);
   const small0=rings[i].r[0]<1e-4, small1=rings[i+1].r[0]<1e-4; const sh=o.shade?o.shade(k,i):0, sideM=o.side?o.side(m,i):1;
   if(small0) this.pane([C[i],P[i+1][m],P[i+1][k]],[sideM,e1,sd],mid,sh); else if(small1) this.pane([P[i][k],P[i][m],C[i+1]],[e0,sideM,sd],mid,sh); else this.pane([P[i][k],P[i][m],P[i+1][m],P[i+1][k]],[e0,sideM,e1,sd],mid,sh); }
  for(const [i,w] of [[0,o.cap0??1],[last,o.cap1??1]]) if(w&&rings[i].r[0]>1e-4){ const inn=C[i].clone().lerp(C[i?last-1:1],.5); for(let k=0;k<n;k++) this.pane([P[i][k],P[i][(k+1)%n],C[i]],[2,0,0],inn); }
  return P; }
 box(c,s,o={}){ const [w,h,d]=s.map(q=>q/2), q=new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.r||[0,0,0]))), T=o.taper??1, K=(x,y,z)=>V(x*w*(y>0?T:1),y*h,z*d*(y>0?T:1)).applyQuaternion(q).add(V(...c)), O=V(...c), e=o.k??2;
  for(const f of [[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[1,-1,-1],[1,-1,1],[1,1,1],[1,1,-1]],[[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]]) this.pane(f.map(p=>K(...p)),e,O); return this; }
 // a cut plate facing +z: outline [x,y], lifted centre, thickness
 plate(out,ctr,lift,th,o={}){ const M=o.m||new THREE.Matrix4(), K=(x,y,z)=>V(x,y,z).applyMatrix4(M), n=out.length, c0=K(...ctr,-th*4), F=K(...ctr,lift), B=K(...ctr,-th);
  for(let i=0;i<n;i++){ const a=out[i], b=out[(i+1)%n]; this.pane([K(...a,0),K(...b,0),F],[2,1,1],c0); this.pane([K(...a,-th),K(...b,-th),B],[2,1,1],K(...ctr,lift+.2)); this.pane([K(...a,0),K(...b,0),K(...b,-th),K(...a,-th)],[2,1,2,1],K(...ctr,-th/2)); } return this; }
 // cloth: f(u 0..1 across, v 0..1 down) -> Vector3, with thickness
 sheet(f,nu,nv,th,o={}){ const G=[...Array(nv+1)].map((_,j)=>[...Array(nu+1)].map((_,i)=>f(i/nu,j/nv,i,j))), Nn=(i,j)=>{ const a=G[j][Math.min(nu,i+1)].clone().sub(G[j][Math.max(0,i-1)]), b=G[Math.min(nv,j+1)][i].clone().sub(G[Math.max(0,j-1)][i]); return a.cross(b).normalize().multiplyScalar(th); }, H=G.map((r,j)=>r.map((p,i)=>p.clone().add(Nn(i,j))));
  const ek=(i,j,v)=>v?(i===0||i===nu?2:1):(j===0||j===nv?2:(o.hem&&j===o.hem?2:1));
  for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ if(o.cols) this.c=o.cols(i,j); const k=[ek(i,j,0),ek(i+1,j,1),ek(i,j+1,0),ek(i,j,1)], a=[G[j][i],G[j][i+1],G[j+1][i+1],G[j+1][i]], b=[H[j][i],H[j][i+1],H[j+1][i+1],H[j+1][i]], m=V(0,0,0); a.concat(b).forEach(p=>m.add(p)); m.divideScalar(8); this.pane(a,k,m); this.pane(b,k,m,o.back||0);
   if(i===0) this.pane([a[0],a[3],b[3],b[0]],0,a[1]); if(i===nu-1) this.pane([a[1],a[2],b[2],b[1]],0,a[0]); if(j===0) this.pane([a[0],a[1],b[1],b[0]],0,a[3]); if(j===nv-1) this.pane([a[3],a[2],b[2],b[3]],0,a[0]); } return this; }
 build(){ const g=new THREE.BufferGeometry(), F=(a,n)=>new THREE.BufferAttribute(new Float32Array(a),n), n=this.pos.length/3, map=new Map(), key=i=>this.part[i]+':'+[0,1,2].map(k=>Math.round(this.pos[i*3+k]*3000)).join();
  for(let i=0;i<n;i++){ const k=key(i); let e=map.get(k); if(!e) map.set(k,e={x:0,y:0,z:0,s:[]}); const t=this.nor.slice(i*3,i*3+3).join(); if(!e.s.includes(t)){ e.s.push(t); e.x+=this.nor[i*3]; e.y+=this.nor[i*3+1]; e.z+=this.nor[i*3+2]; } }
  const sm=new Float32Array(n*3), no=new Float32Array(n*3), a=V(0,0,0), b=V(0,0,0); for(let i=0;i<n;i++){ const e=map.get(key(i)); a.set(e.x,e.y,e.z).normalize(); if(!a.lengthSq()) a.fromArray(this.nor,i*3); a.toArray(sm,i*3); b.fromArray(this.nor,i*3).lerp(a,this.round??.42).normalize().toArray(no,i*3); }
  g.setAttribute('position',F(this.pos,3)); g.setAttribute('normal',new THREE.BufferAttribute(no,3)); g.setAttribute('aSmooth',new THREE.BufferAttribute(sm,3)); g.setAttribute('color',F(this.col,3)); g.setAttribute('aWeak',F(this.weak,4)); g.setAttribute('aStrong',F(this.strong,4)); g.setAttribute('aGlow',F(this.glow,1));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint16Array(this.si),4)); g.setAttribute('skinWeight',F(this.sw,4)); g.computeBoundingSphere(); return g; } }

// the glass itself: strong flat colour, a lighter heart in each pane, lead on the edges, a cool rim and one window highlight
const glassU={ uLead:{value:1}, uFlash:{value:0}, uTime:{value:0} };
function glassMat(o={}){ const own={ uHit:{value:0}, uGlow:{value:o.glow??.5} }, m=new THREE.MeshStandardMaterial({ vertexColors:true, roughness:o.rough??.42, metalness:0 }); m.userData.u=own;
 m.onBeforeCompile=s=>{ Object.assign(s.uniforms,glassU,own);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aWeak,aStrong;attribute float aGlow;varying vec4 vWeak,vStrong;varying float vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWeak=aWeak;vStrong=aStrong;vG=aGlow;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vWeak,vStrong;varying float vG;uniform float uHit,uGlow,uLead,uFlash;\nfloat m4(vec4 v){return min(min(v.x,v.y),min(v.z,v.w));}')
   .replace('#include <color_fragment>',`#include <color_fragment>
    float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1));
    float dw=m4(vWeak),ds=m4(vStrong),pw=max(fwidth(dw),1e-4),ps=max(fwidth(ds),1e-4);
    float near=min(dw,ds);
    diffuseColor.rgb*=mix(${(o.edge??.74).toFixed(2)},1.1,smoothstep(0.,${(o.heart??.034).toFixed(3)},near));
    float kw=1.-smoothstep(${(o.weak??.0028).toFixed(4)},${(o.weak??.0028).toFixed(4)}+pw*1.3,dw),ks=1.-smoothstep(${(o.strong??.0075).toFixed(4)}*uLead,${(o.strong??.0075).toFixed(4)}*uLead+ps*1.2,ds);
    float leadK=max(ks,kw*${(o.weakA??.55).toFixed(2)}*(1.-.6*smoothstep(.0035,.011,pw)));
    vec3 pane=diffuseColor.rgb; diffuseColor.rgb=mix(pane,vec3(.0037,.004,.0075),leadK);`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float fr=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),3.);
    vec3 H=normalize(normalize(vViewPosition)+normalize(vec3(-.45,.85,.5)));
    float win=pow(max(dot(normalize(vNormal),H),0.),46.);
    totalEmissiveRadiance+=(1.-leadK)*(pane*(uGlow*(1.-.78*smoothstep(.18,.75,lum))+vG)+fr*vec3(.32,.36,.62)*.42+win*vec3(1.,.95,.85)*${(o.win??.2).toFixed(2)});
    totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(1.,.93,.82),uHit);`); };
 m.customProgramCacheKey=()=>'glass'+JSON.stringify(o); return m; }
function hullMat(w,skin){ const m=new THREE.MeshBasicMaterial({ color:LEAD, side:THREE.BackSide }); m.onBeforeCompile=s=>{ s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aSmooth;').replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed+=aSmooth*${w.toFixed(4)};`); }; m.customProgramCacheKey=()=>'hull'+w; return m; }
