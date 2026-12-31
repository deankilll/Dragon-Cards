// מה שמסומן על הרצפה: משבצות שאפשר להגיע אליהן, טווח, מטרה, אזור, מחסה, ושטחים (אש, קורים, ענן). הצבעים מגיעים מ-look.css דרך link.js.
// לוח אחד לכל 20 המשבצות: מילוי, שטח ואז מסגרת. מעליו הלהבות, החוטים והענן, נמוכים בקדמת המשבצת כדי שהדמות תיראה.
const ZKIND=['wall','web','cloud'], ZEROS=n=>new Float32Array(n);
class Marks{
 constructor(st){ this.st=st; const g=new THREE.PlaneGeometry(.965,.965); g.rotateX(-PI/2); this.a={}; for(const [k,n] of [['aFill',4],['aB1',4],['aB2',4],['aZ',4]]){ this.a[k]=new THREE.InstancedBufferAttribute(ZEROS(SQ*n),n); g.setAttribute(k,this.a[k]); }
  this.u={ uT:{value:0} }; const m=new THREE.ShaderMaterial({ uniforms:this.u, transparent:true, depthWrite:false, toneMapped:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2,
   vertexShader:`attribute vec4 aFill,aB1,aB2,aZ;varying vec4 vF,vA,vB,vZ;varying vec2 vP,vW;void main(){vF=aFill;vA=aB1;vB=aB2;vZ=aZ;vP=vec2(position.x,position.z);vec4 w=instanceMatrix*vec4(position,1.);vW=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`varying vec4 vF,vA,vB,vZ;varying vec2 vP,vW;uniform float uT;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float box(vec2 p,float b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec4 over(vec4 a,vec3 c,float k){float o=k+a.a*(1.-k);return vec4(o>0.?(c*k+a.rgb*a.a*(1.-k))/o:c,o);}
void main(){float d=box(vP,.4825,.06),w=fwidth(d);if(d>w)discard;vec4 c=vec4(vF.rgb,vF.a);
if(vZ.x>.5){float f=n(vW*vec2(5.,3.4)+vec2(0.,uT*1.7))*.65+n(vW*vec2(11.,8.)+vec2(uT*.5,uT*2.9))*.35;vec3 q=mix(vec3(.62,.07,.02),vec3(1.,.36,.07),smoothstep(.25,.55,f));q=mix(q,vec3(1.,.74,.22),smoothstep(.55,.74,f));c=over(c,q,.86);}
if(vZ.z>.5){float f=n(vW*3.1+vec2(uT*.13,-uT*.1))*.6+n(vW*7.+vec2(-uT*.2,uT*.12))*.4;vec3 q=mix(vec3(.09,.22,.02),vec3(.27,.5,.07),smoothstep(.3,.62,f));q=mix(q,vec3(.45,.72,.16),smoothstep(.62,.74,f));c=over(c,q,.74);}
if(vZ.y>.5){float r=length(vP),a=atan(vP.y,vP.x),s=.5236,m=abs(mod(a,s)-s*.5),sp=smoothstep(.013+w,.008,r*sin(s*.5-m)),sag=r*(1.+.16*cos((m-.0)*6.)),k=abs(mod(sag,.125)-.0625),rg=smoothstep(.009+w,.004,k);c=over(c,vec3(.86,.89,.96),.12);c=over(c,vec3(.97,.98,1.),max(sp,rg)*.5);}
if(vB.a>0.)c=over(c,vB.rgb,smoothstep(-vA.a-vB.a-w,-vA.a-vB.a+w,d));
if(vA.a>0.)c=over(c,vA.rgb,smoothstep(-vA.a-w,-vA.a+w,d));
if(vZ.w>.5)c=over(c,vec3(1.),smoothstep(-.05-w,-.05+w,d));
c.a*=1.-smoothstep(-w,w,d);if(c.a<.004)discard;gl_FragColor=vec4(c.rgb,c.a);
#include <colorspace_fragment>
}` });
  const q=this.m=new THREE.InstancedMesh(g,m,SQ); for(let i=0;i<SQ;i++){ const c=tileAt(i); q.setMatrixAt(i,st.M.makeTranslation(c.x,.006,c.z)); } q.frustumCulled=false; q.renderOrder=1; st.S.add(q); this.key=''; this.zkey='';
  // להבות: הגובה והריצוד נעשים בכרטיס המסך, אז אין עבודה בכל תמונה
  const fg=new THREE.LatheGeometry([[0,0],[.3,.1],[.44,.28],[.34,.52],[.14,.8],[0,1]].map(q=>new THREE.Vector2(...q)),6); this.fa=new THREE.InstancedBufferAttribute(ZEROS(SQ*12),1); fg.setAttribute('aPh',this.fa); this.flames=new THREE.InstancedMesh(fg,new THREE.ShaderMaterial({ uniforms:this.u, toneMapped:false, side:THREE.DoubleSide, transparent:true, depthWrite:false,
   vertexShader:`attribute float aPh;varying float vY;varying float vN;uniform float uT;void main(){vY=position.y;vec3 p=position;float t=uT*6.+aPh*40.;p.y*=.78+.22*sin(t)+.14*sin(t*1.73);p.x+=sin(t*.8+p.y*3.)*.2*p.y;p.z+=cos(t*.7+p.y*2.)*.14*p.y;vN=dot(normalize(normalMatrix*mat3(instanceMatrix)*normal),normalize(vec3(-.4,.6,.7)));gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}`,
   fragmentShader:`varying float vY,vN;void main(){vec3 c=mix(vec3(.86,.16,.02),vec3(1.,.62,.12),smoothstep(.02,.3,vY));c=mix(c,vec3(.95,.2,.02),smoothstep(.4,.95,vY));c*=.86+.26*step(.2,vN);gl_FragColor=vec4(c,.95-.3*vY);
#include <colorspace_fragment>
}` }),SQ*12); this.flames.count=0; this.flames.frustumCulled=false; this.flames.renderOrder=2; st.S.add(this.flames);
  // ענן: כדורי ערפל רכים, נמוכים
  const pg=new THREE.PlaneGeometry(1,1); this.pa=new THREE.InstancedBufferAttribute(ZEROS(SQ*6*4),4); pg.setAttribute('aP',this.pa); this.puffs=new THREE.InstancedMesh(pg,new THREE.ShaderMaterial({ uniforms:this.u, transparent:true, depthWrite:false, toneMapped:false,
   vertexShader:`attribute vec4 aP;varying vec2 vP;varying float vK;uniform float uT;void main(){vP=position.xy*2.;vK=fract(aP.w*7.3);vec3 c=aP.xyz;float t=uT*.7+aP.w*30.;c.x+=sin(t)*.09;c.y+=sin(t*1.3)*.035;c.z+=cos(t*.9)*.07;vec4 v=viewMatrix*vec4(c,1.);v.xy+=position.xy*(.46+.2*vK);gl_Position=projectionMatrix*v;}`,
   fragmentShader:`varying vec2 vP;varying float vK;void main(){float r=length(vP);if(r>1.)discard;float a=1.-smoothstep(.35,1.,r);vec3 c=mix(vec3(.12,.3,.03),vec3(.42,.68,.13),smoothstep(-.7,.8,vP.y+.3*vK));gl_FragColor=vec4(c,a*.5);
#include <colorspace_fragment>
}` }),SQ*6); this.puffs.count=0; this.puffs.frustumCulled=false; this.puffs.renderOrder=3; st.S.add(this.puffs); this.web=null; }
 update(t){ this.u.uT.value=t; }
 // list[p] = { fill:[r,g,b,a], b1:[r,g,b,w], b2, at, dim }, zones[p] = מסכת הסוגים שיש במשבצת (1 אש, 2 קורים, 4 ענן)
 set(list,zones){ const { aFill,aB1,aB2,aZ }=this.a, no=[0,0,0,0]; list.forEach((m,i)=>{ aFill.setXYZW(i,...(m.fill||no)); aB1.setXYZW(i,...(m.b1||no)); aB2.setXYZW(i,...(m.b2||no)); aZ.setXYZW(i,zones[i]&1,zones[i]>>1&1,zones[i]>>2&1,m.at?1:0); _c.copy(this.st.tileC[i]); if(m.dim) _c.multiplyScalar(.5); if(m.fill) _c.setRGB(...m.fill.slice(0,3)).multiplyScalar(1.5); this.st.tiles.setColorAt(i,_c); }); for(const k in this.a) this.a[k].needsUpdate=true; this.st.tiles.instanceColor.needsUpdate=true; const z=zones.join(''); if(z!==this.zkey){ this.zkey=z; this.raise(zones); } }
 // מה שעומד מעל הרצפה. הלהבות והחוטים בקצות המשבצת, והקדמיים נמוכים
 raise(zones){ const R=rng(77), M=this.st.M, q=new THREE.Quaternion(), e=new THREE.Euler(); let n=0, k=0; const segs=[]; for(let p=0;p<SQ;p++){ const c=tileAt(p), wall=this.st.pil.has(p); if(zones[p]&1) for(let i=0;i<12;i++){ const a=(i+R(-.25,.25))/12*PI*2, x=Math.sin(a), z=Math.cos(a), s=Math.max(Math.abs(x),Math.abs(z)), r=R(.36,.43)/s, front=z>.3, h=front?R(.2,.3):R(.34,.62), w=R(.12,.18); M.compose(V(c.x+x*r,.01,c.z+z*r),q.setFromEuler(e.set(0,R(0,6),0)),V(w,h,w)); this.flames.setMatrixAt(n,M); this.fa.setX(n++,R()); }
   if(zones[p]&4) for(let i=0;i<6;i++){ const a=(i+R(-.3,.3))/6*PI*2; this.pa.setXYZW(k++,c.x+Math.sin(a)*R(.26,.4),i%2?R(.1,.16):R(.16,.3),c.z+Math.cos(a)*R(.26,.4),R()); }
   if(zones[p]&2){ const y=wall?.4:.24, o=V(c.x,.02,c.z), C=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>V(c.x+x*.44,z>0?.05:y,c.z+z*.44)), H=C.map((v,i)=>v.clone().lerp(C[(i+1)%4],.5).setY((v.y+C[(i+1)%4].y)/2*.62)); const ring=[...C.flatMap((v,i)=>[v,H[i]])]; for(const v of ring) segs.push([o,v]); for(const f of [.5,.82]) ring.forEach((v,i)=>segs.push([o.clone().lerp(v,f),o.clone().lerp(ring[(i+1)%8],f)])); for(const v of C) segs.push([v,V(v.x,.0,v.z)]); } }
  this.flames.count=n; this.flames.instanceMatrix.needsUpdate=true; this.fa.needsUpdate=true; this.puffs.count=k; this.pa.needsUpdate=true; if(this.web){ this.st.S.remove(this.web); this.web.geometry.dispose(); this.web.material.dispose(); this.web=null; } if(segs.length){ this.web=this.st.threads(segs,.0065,'#f4f6fc',.8); this.web.renderOrder=2; this.st.S.add(this.web); } }
 get moving(){ return this.flames.count>0||this.puffs.count>0; }
 warm(on){ if(on){ this.w=[this.flames.count,this.puffs.count]; this.flames.count=this.puffs.count=1; } else [this.flames.count,this.puffs.count]=this.w; }
 clear(){ this.set([...Array(SQ)].map(()=>({})),Array(SQ).fill(0)); }
 off(){ for(const m of [this.m,this.flames,this.puffs]){ m.geometry.dispose(); m.material.dispose(); m.dispose(); } }
}
