// Original procedural 3D models. Characters are built facing +x, feet at y=0, about 2.2 units tall.
import * as THREE from 'three';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let s=11;export const R=()=>{s=(s*16807)%2147483647;return s/2147483647};export const seed=n=>{s=n*7919+13};export const rr=(a,b)=>a+R()*(b-a);
export const rbox=(w,h,d,r=.05,seg=2)=>new RoundedBoxGeometry(w,h,d,seg,Math.min(r,w/2.01,h/2.01,d/2.01));

// tube with changing radius, optionally squashed in z
export function taper(pts,radii,N=16,S=12,flat=1){const c=new THREE.CatmullRomCurve3(pts),fr=c.computeFrenetFrames(N,false),pos=[],idx=[],uv=[];const rad=t=>{const x=t*(radii.length-1),i=Math.min(radii.length-2,Math.floor(x));return radii[i]+(radii[i+1]-radii[i])*(x-i)};
 for(let i=0;i<=N;i++){const p=c.getPoint(i/N),r=rad(i/N);for(let j=0;j<=S;j++){const a=j/S*Math.PI*2,n=fr.normals[i].clone().multiplyScalar(Math.cos(a)*r).addScaledVector(fr.binormals[i],Math.sin(a)*r);pos.push(p.x+n.x,p.y+n.y,p.z+n.z*flat);uv.push(j/S,i/N)}}
 for(let i=0;i<N;i++)for(let j=0;j<S;j++){const a=i*(S+1)+j,b=a+S+1;idx.push(a,b,a+1,b,b+1,a+1)}
 for(const e of[0,N]){const p=c.getPoint(e/N),k=pos.length/3;pos.push(p.x,p.y,p.z);uv.push(.5,.5);for(let j=0;j<S;j++){const a=e*(S+1)+j;e?idx.push(k,a+1,a):idx.push(k,a,a+1)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
export function limb(a,b,r1,r2,S=12){const d=b.clone().sub(a),g=new THREE.CylinderGeometry(r2,r1,d.length(),S);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()));g.translate(...a.clone().add(b).multiplyScalar(.5).toArray());return g}
export const lathe=(p,S=28)=>new THREE.LatheGeometry(p.map(([y,r])=>new THREE.Vector2(r,y)),S);
export const ball=(p,r,S=16,sc=[1,1,1])=>{const g=new THREE.SphereGeometry(r,S,Math.max(4,Math.round(S*.7)));g.scale(...sc);g.translate(p.x,p.y,p.z);return g};
export function extr(shape,depth,bev=.012,seg=1){const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:seg,curveSegments:14});return g}
export function starShape(r,r2,n=5){const h=new THREE.Shape();for(let i=0;i<n*2;i++){const a=i*Math.PI/n+Math.PI/2,q=i%2?r2:r;i?h.lineTo(q*Math.cos(a),q*Math.sin(a)):h.moveTo(q*Math.cos(a),q*Math.sin(a))}h.closePath();return h}
function sheet(f,U=22,W=14){const g=new THREE.PlaneGeometry(1,1,U,W),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=f(p.getX(i)*2,.5-p.getY(i));p.setXYZ(i,...v)}g.computeVertexNormals();return g}

// lo=true gives large facets for the glass version
export function fighter(lo){const S=lo?7:20,s2=lo?6:14,o=[],add=(k,...g)=>g.forEach(x=>o.push([k,x]));
 // legs
 const hip=[V(.06,.98,.17),V(-.06,.98,-.17)],kn=[V(.27,.58,.24),V(-.16,.56,-.26)],an=[V(.24,.14,.27),V(-.36,.14,-.29)];
 for(const i of[0,1]){add('cloth',limb(hip[i],kn[i],.17,.125,s2));add('steel',limb(kn[i],an[i],.135,.1,s2));add('steelD',ball(kn[i].clone().add(V(.03,.02,0)),.135,s2,[1,1.05,1]));
  if(!lo)add('gold',limb(kn[i].clone().lerp(an[i],.86),kn[i].clone().lerp(an[i],.94),.112,.112,s2));
  const b=lo?new THREE.BoxGeometry(.36,.16,.21):rbox(.38,.17,.22,.08,3);b.translate(an[i].x+.07,.085,an[i].z);add('steelD',b)}
 // body
 const T=lathe([[.94,.0],[.95,.26],[1.08,.275],[1.28,.35],[1.46,.375],[1.6,.27],[1.67,.15],[1.68,0]],S);T.scale(.86,1,1.12);add('steel',T);
 const ridge=lo?null:limb(V(.24,1.05,0),V(.325,1.44,0),.022,.03,8);if(ridge)add('gold',ridge);
 const sk=lathe([[.64,.41],[.8,.36],[1.0,.275]],S);const p=sk.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i);if(y<.95){const k=1+.07*Math.cos(a*8);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}}sk.computeVertexNormals();add('red2',sk);
 const bl=lathe([[.95,.29],[.96,.305],[1.04,.305],[1.05,.29]],S);add('leather',bl);const bk=lo?new THREE.BoxGeometry(.06,.13,.15):rbox(.06,.13,.15,.02);bk.translate(.3,1.0,0);add('gold',bk);
 // cape
 add('red',sheet((u,v)=>[-.24-v*.62-.07*Math.cos(u*8)*v-.05*v*v,1.6-v*1.42+.03*Math.cos(u*8)*v,u*(.33+v*.36)],lo?5:26,lo?5:16));
 add('red',taper([V(.12,1.6,.3),V(-.18,1.66,.2),V(-.24,1.66,-.2),V(.12,1.6,-.3)],[.05,.1,.1,.05],lo?6:16,lo?5:10));
 // helmet
 const H=lathe([[1.66,.17],[1.7,.2],[1.86,.212],[1.98,.21],[2.1,.165],[2.17,.08],[2.19,0]],S);H.scale(1.08,1,.94);H.translate(.03,0,0);add('steel',H);
 const slit=new THREE.BoxGeometry(.05,.045,.27);slit.translate(.235,1.93,0);add('dark',slit);const nose=new THREE.BoxGeometry(.05,.2,.035);nose.translate(.246,1.8,0);add('dark',nose);
 if(!lo){add('gold',lathe([[1.985,.2],[1.99,.222],[2.02,.219],[2.025,.2]],S).scale(1.08,1,.94).translate(.03,0,0));for(let i=0;i<3;i++)for(const z of[-1,1]){add('dark',ball(V(.222-.02*i,1.78,z*(.07+.035*i)),.012,8))}}
 add('red',taper([V(.14,2.18,0),V(-.02,2.36,0),V(-.28,2.38,0),V(-.5,2.18,0),V(-.56,1.92,0)],[.05,.12,.15,.12,.015],lo?6:20,lo?5:12,.62));
 // arms
 const sh=V(0,1.5,.42),el=V(.1,1.2,.68),ha=V(.42,1.3,.86);add('cloth',limb(sh,el,.12,.1,s2));add('steel',limb(el,ha,.12,.085,s2));add('steelD',ball(el,.115,s2));add('leather',ball(ha,.105,s2));
 const s3=V(0,1.5,-.42),e2=V(.26,1.22,-.55),h2=V(.54,1.24,-.36);add('cloth',limb(s3,e2,.12,.1,s2));add('steel',limb(e2,h2,.12,.09,s2));
 for(const z of[-1,1]){add('steel',ball(V(-.01,1.56,z*.42),.205,S,[1.05,.86,1]));if(!lo){add('gold',new THREE.TorusGeometry(.2,.018,8,28).rotateX(Math.PI/2).translate(-.01,1.51,z*.42));add('steelD',ball(V(0,1.44,z*.47),.175,S,[1.05,.8,1]))}}
 // sword, tilted
 const sw=(g)=>g.rotateZ(-.12).rotateX(.3).translate(ha.x,ha.y,ha.z);
 const bl2=new THREE.CylinderGeometry(.068,.082,1.12,4);bl2.scale(1,1,.3);bl2.translate(0,.76,0);add('blade',sw(bl2));const tip=new THREE.ConeGeometry(.068,.2,4);tip.scale(1,1,.3);tip.translate(0,1.42,0);add('blade',sw(tip));
 add('gold',sw((lo?new THREE.BoxGeometry(.44,.07,.09):rbox(.46,.07,.09,.03)).translate(0,.17,0)),sw(ball(V(0,-.2,0),.062,s2)));add('leather',sw(new THREE.CylinderGeometry(.036,.036,.32,s2).translate(0,-.02,0)));
 // shield
 const sp=new THREE.Shape();sp.moveTo(0,.42);sp.bezierCurveTo(.12,.36,.26,.34,.36,.35);sp.bezierCurveTo(.38,-.05,.26,-.34,0,-.52);sp.bezierCurveTo(-.26,-.34,-.38,-.05,-.36,.35);sp.bezierCurveTo(-.26,.34,-.12,.36,0,.42);
 const put=g=>g.rotateY(Math.PI/2).translate(.66,1.2,-.3);
 const back=extr(sp,.05,.035,3);add('gold',put(back));const fr=extr(sp,.02,.0);fr.scale(.88,.88,1);fr.translate(0,0,.08);add('red',put(fr));const st=extr(starShape(.2,.088),.03,.01);st.translate(0,.03,.1);add('gold',put(st));
 return o}
export function wizard(lo){const S=lo?8:40,s2=lo?6:14,o=[],add=(k,...g)=>g.forEach(x=>o.push([k,x]));
 const folds=(g,n,a)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),y=p.getY(i),k=1+a*Math.cos(Math.atan2(z,x)*n)*Math.max(0,1-y/1.05);p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();return g};
 add('robe',folds(lathe([[.1,.57],[.2,.54],[.5,.43],[.85,.31],[1.05,.265],[1.3,.31],[1.46,.31],[1.58,.2],[1.64,.1],[1.65,0]],S),lo?4:11,lo?0:.055));
 add('gold',folds(lathe([[.02,0],[.02,.58],[.03,.6],[.12,.585],[.13,.55]],S),lo?4:11,lo?0:.055));
 if(!lo)add('gold',folds(lathe([[.2,.535],[.2,.55],[.225,.545],[.23,.525]],S),11,.055));
 add('gold',lathe([[1.0,.27],[1.01,.292],[1.09,.292],[1.1,.27]],S));const bk=new THREE.OctahedronGeometry(.07);bk.scale(.6,1,1);bk.translate(.3,1.045,0);add('gem',bk);
 if(!lo){add('gold',taper([V(.29,1.02,.06),V(.36,.8,.09),V(.43,.5,.1)],[.02,.026,.03],8,6));const po=rbox(.14,.17,.12,.05,3);po.translate(.14,.92,.32);add('leather',po)}
 add('cloak',sheet((u,v)=>[-.2-v*.52-.06*Math.cos(u*7)*v,1.56-v*1.48,u*(.32+v*.42)],lo?5:26,lo?5:16));
 add('cloak',taper([V(.2,1.5,.3),V(-.14,1.6,.3),V(-.22,1.62,-.0),V(-.14,1.6,-.3),V(.2,1.5,-.3)],[.05,.11,.13,.11,.05],lo?6:18,lo?5:12));
 // head
 add('skin',ball(V(.03,1.8,0),.178,lo?8:20,[1,1.1,.95]));add('skin',taper([V(.17,1.86,0),V(.27,1.8,0),V(.32,1.755,0)],[.035,.05,.03],6,s2));
 if(!lo){for(const z of[-1,1]){add('dark',ball(V(.183,1.862,z*.072),.022,10));add('white',taper([V(.18,1.915,z*.03),V(.205,1.93,z*.085),V(.15,1.91,z*.15)],[.018,.032,.012],8,8))}for(const z of[-1,1])add('white',taper([V(.21,1.745,z*.02),V(.235,1.72,z*.09),V(.2,1.6,z*.16)],[.03,.042,.008],10,8))}
 add('white',taper([V(.08,1.76,0),V(.2,1.64,0),V(.3,1.4,0),V(.33,1.16,0),V(.42,.98,0)],[.15,.17,.145,.09,.008],lo?5:20,lo?6:18,1.02));
 add('white',ball(V(-.08,1.76,0),.17,lo?7:16,[.9,1.2,1.05]));
 // hat
 const br=lathe([[1.94,.0],[1.93,.2],[1.915,.4],[1.94,.48],[1.965,.485],[1.96,.4],[1.98,.2],[2.0,0]],S);br.rotateZ(.1);br.translate(.19,0,0);add('hat',br);
 add('hat',taper([V(.0,1.95,0),V(.0,2.16,0),V(-.05,2.4,0),V(-.19,2.62,0),V(-.4,2.66,0),V(-.52,2.56,0)],[.225,.19,.135,.085,.045,.006],lo?6:24,lo?7:22));
 add('gold',taper([V(.0,1.985,0),V(0,2.07,0)],[.232,.218],1,lo?7:22));if(!lo){const b=extr(starShape(.075,.034),.02,.006);b.rotateY(Math.PI/2);b.translate(.215,2.03,0);add('gem',b)}
 // casting arm (z-), staff arm (z+)
 add('robe2',taper([V(.02,1.48,-.32),V(.28,1.24,-.56),V(.56,1.24,-.66)],[.13,.16,.22],lo?3:12,s2));add('gold',taper([V(.545,1.24,-.655),V(.585,1.24,-.67)],[.226,.232],1,s2));
 const h=V(.7,1.27,-.71);add('skin',ball(h,.075,s2,[1.1,.7,1]));for(let i=0;i<4;i++)add('skin',taper([h.clone().add(V(.04,0,(i-1.5)*.04)),h.clone().add(V(.12,.03,(i-1.5)*.055)),h.clone().add(V(.15,.1,(i-1.5)*.06))],[.022,.02,.012],4,lo?4:8));add('skin',taper([h.clone().add(V(-.01,0,.05)),h.clone().add(V(.02,.09,.1))],[.024,.014],3,lo?4:8));
 add('robe2',taper([V(.02,1.48,.32),V(.18,1.24,.5),V(.4,1.2,.52)],[.13,.16,.2],lo?3:12,s2));add('gold',taper([V(.39,1.2,.52),V(.43,1.2,.52)],[.205,.208],1,s2));add('skin',ball(V(.5,1.2,.52),.08,s2));
 add('wood',taper([V(.5,.02,.52),V(.49,.8,.53),V(.51,1.6,.52),V(.49,2.2,.52)],[.032,.036,.034,.046],lo?4:16,lo?5:10));
 add('wood',taper([V(.49,2.18,.52),V(.33,2.3,.52),V(.3,2.5,.52),V(.43,2.66,.52)],[.045,.045,.035,.01],lo?4:14,lo?5:10));add('wood',taper([V(.49,2.18,.52),V(.65,2.3,.52),V(.68,2.5,.52),V(.56,2.64,.52)],[.045,.045,.035,.01],lo?4:14,lo?5:10));
 const c=new THREE.OctahedronGeometry(.115);c.scale(.85,1.35,.85);c.translate(.49,2.48,.52);add('gem',c);
 return o}
// parts -> group of merged meshes, one per material key
export function assemble(parts,mat,onGeo){const by={};for(let[k,g]of parts){g=g.index?g.toNonIndexed():g;for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));(by[k]??=[]).push(g)}
 const G=new THREE.Group();for(const k in by){let g=mergeGeometries(by[k]);if(onGeo)g=onGeo(g,k,G)||g;const m=new THREE.Mesh(g,mat(k));m.castShadow=m.receiveShadow=true;m.name=k;G.add(m)}return G}
// cylinders along sharp edges: the lead between glass pieces
export function lead(geo,r,mat,ang=14){const e=new THREE.EdgesGeometry(geo,ang),p=e.attributes.position,n=p.count/2,I=new THREE.InstancedMesh(new THREE.CylinderGeometry(r,r,1,5,1),mat,n),m=new THREE.Matrix4(),q=new THREE.Quaternion(),a=V(),b=V(),u=V(0,1,0);for(let i=0;i<n;i++){a.fromBufferAttribute(p,i*2);b.fromBufferAttribute(p,i*2+1);const d=b.clone().sub(a),l=d.length()||1e-6;q.setFromUnitVectors(u,d.divideScalar(l));m.compose(a.add(b).multiplyScalar(.5),q,V(1,l+r,1));I.setMatrixAt(i,m)}return I}
export function d20(r,faceMat,lineMat,ink,font){const g=new THREE.IcosahedronGeometry(r,0),G=new THREE.Group();const M=new THREE.Mesh(g,faceMat);M.castShadow=true;G.add(M);const base=new THREE.IcosahedronGeometry(r,0);G.add(lead(base,r*.022,lineMat));const nums=[17,3,12,8,20,5,14,1,9,18,6,11,16,2,13,7,19,4,15,10];const p=g.attributes.position;G.userData.faces=[];
 for(let i=0;i<20;i++){const a=V().fromBufferAttribute(p,i*3),b=V().fromBufferAttribute(p,i*3+1),c=V().fromBufferAttribute(p,i*3+2),m=a.clone().add(b).add(c).divideScalar(3),n=m.clone().normalize();const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');x.fillStyle=ink;x.font=font;x.textAlign='center';x.textBaseline='middle';x.fillText(nums[i]+(nums[i]==6||nums[i]==9?'.':''),64,70);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const q=new THREE.Mesh(new THREE.PlaneGeometry(r*.8,r*.8),new THREE.MeshBasicMaterial({map:t,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));q.position.copy(m).addScaledVector(n,.004);const up=a.clone().sub(m).normalize(),X=up.clone().cross(n);q.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,up,n));G.add(q);G.userData.faces.push({n,up,num:nums[i]})}
 // orientation that shows face i toward dir
 G.userData.show=(i,dir)=>{const f=G.userData.faces[i],z=dir.clone().normalize(),y=V(0,1,0).addScaledVector(z,-z.y).normalize(),x=y.clone().cross(z),A=new THREE.Matrix4().makeBasis(f.up.clone().cross(f.n),f.up,f.n),B=new THREE.Matrix4().makeBasis(x,y,z);return new THREE.Quaternion().setFromRotationMatrix(B.multiply(A.transpose()))};return G}
