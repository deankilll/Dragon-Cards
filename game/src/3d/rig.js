// מתוך הניסיון 0.2: אותן דמויות ואותה תנועה. נוספו: זריקה, הרמה, התחמקות, מגן, מכת מטה, שכיבה, והמתנה באמצע מהלך.
// Bones, poses and motion. A pose is a short list of numbers (hips, chest, head, hands, weapon, feet); clips are key poses with
// their own easing; elbows and knees are solved from the hands and feet, and cloth, plume, beard and hat tip hang on springs.
const SLOT={hp:0,hr:3,tr:6,hd:9,LH:12,RH:15,WR:18,SR:21,LF:24,RF:27,lp:30,rp:31}, NP=32;
const EASE={ lin:t=>t, io:t=>t*t*(3-2*t), in:t=>t*t*t, out:t=>1-(1-t)**3, back:t=>1+2.2*(t-1)**3+1.2*(t-1)**2, hold:t=>t<1?0:1 };
const pose=(base,o)=>{ const p=Float32Array.from(base); for(const k in o){ const v=o[k], s=SLOT[k]; if(Array.isArray(v)) v.forEach((x,i)=>p[s+i]=x); else p[s]=v; } return p; };
const BASE={
 fighter:pose(new Float32Array(NP),{hp:[0,-.018,0],hr:[0,-.12,0],tr:[.06,.05,0],hd:[-.12,.12,0],LH:[.2,.045,.2],RH:[-.3,.05,.13],WR:[-.12,0,.46],SR:[-.06,.3,0],LF:[.115,0,.07],RF:[-.125,0,-.06]}),
 wizard:pose(new Float32Array(NP),{hp:[0,0,0],hr:[0,0,0],tr:[.03,-.06,0],hd:[-.2,-.3,0],LH:[.26,.055,.17],RH:[-.3,.05,.12],WR:[.0,0,.12],LF:[.09,0,.02],RF:[-.09,0,-.02]}) };
// keys: [time, changes, easing into this key]. A change stays until another key changes it; '*' returns to the base pose
const CLIPS={
 fighter:{
  slash:{ hold:.36, hit:.44, keys:[[0,{}],[.25,{hp:[0,-.055,-.07],hr:[0,-.5,0],tr:[-.2,-.45,-.08],hd:[0,.75,0],RH:[-.17,.40,-.05],WR:[-1.05,0,.5],LH:[.2,.06,.24],RF:[-.15,0,-.12]},'io'],[.36,{hp:[0,-.06,-.085],tr:[-.26,-.5,-.1],RH:[-.16,.42,-.08],WR:[-1.25,0,.55]},'out'],
   [.46,{hp:[.02,-.09,.2],hr:[.12,.4,0],tr:[.42,.55,.1],hd:[-.3,-.5,0],RH:[.08,.03,.33],WR:[1.75,0,-.35],LH:[.27,.05,.02],RF:[-.09,0,.27],LF:[.13,0,-.04]},'in'],[.6,{RH:[.17,-.09,.25],WR:[2.35,0,-.75],tr:[.5,.68,.12],hp:[.02,-.105,.21]},'out'],[.78,{},'lin'],[1.12,'*','io']] },
  // hold = where the move waits while the dice roll, hit = the moment it lands or leaves the hand
  throw:{ hold:.26, hit:.4, keys:[[0,{}],[.26,{hp:[0,-.04,-.1],hr:[0,-.55,0],tr:[-.24,-.5,-.06],hd:[0,.8,0],RH:[-.26,.34,-.12],WR:[-.9,0,.5],LH:[.16,.16,.26],RF:[-.15,0,-.14]},'io'],[.4,{hp:[0,-.06,.17],hr:[.1,.35,0],tr:[.36,.5,.06],hd:[-.25,-.45,0],RH:[.0,.14,.36],WR:[1.35,0,0],LH:[.3,.06,-.02],RF:[-.1,0,.22]},'in'],[.56,{tr:[.42,.56,.06]},'out'],[.95,'*','io']] },
  bash:{ hold:.24, hit:.36, keys:[[0,{}],[.24,{hp:[0,-.05,-.1],hr:[0,.45,0],tr:[-.12,.5,0],hd:[0,-.5,0],LH:[.24,.1,.06],SR:[-.1,.6,0],LF:[.13,0,-.1]},'io'],[.36,{hp:[0,-.07,.22],hr:[.1,-.35,0],tr:[.3,-.4,0],hd:[-.2,.4,0],LH:[.02,.13,.36],SR:[-.15,-.1,0],LF:[.1,0,.26],RF:[-.13,0,-.12]},'in'],[.55,{},'lin'],[.95,'*','io']] },
  raise:{ hit:.32, keys:[[0,{}],[.32,{hp:[0,.012,0],tr:[-.12,-.12,0],hd:[-.4,.1,0],RH:[-.2,.43,.06],WR:[-.1,0,.12],LH:[.28,.05,.12]},'back'],[.72,{},'lin'],[1.1,'*','io']] },
  dodge:{ keys:[[0,{}],[.13,{hp:[.13,-.07,-.09],hr:[0,.2,-.1],tr:[-.1,.35,-.3],hd:[0,-.2,.1],LH:[.24,.14,.2],LF:[.19,0,.0],RF:[-.08,.03,-.06]},'out'],[.3,{},'lin'],[.6,'*','io']] },
  hit:{ keys:[[0,{}],[.07,{hp:[0,-.03,-.1],tr:[-.34,.28,.1],hd:[-.5,.1,.12],LH:[.31,.1,.1],RH:[-.34,.06,.03],WR:[.1,0,.9]},'out'],[.22,{hp:[0,-.075,-.12],tr:[.28,.2,.04],hd:[.18,.1,0],LF:[.13,0,.02],RF:[-.14,0,-.17]},'io'],[.62,'*','io']] },
  blast:{ keys:[[0,{}],[.1,{hp:[0,-.02,-.2],hr:[-.25,0,0],tr:[-.55,.1,.12],hd:[-.6,0,.15],LH:[.36,.25,.05],RH:[-.38,.24,-.03],WR:[-.5,0,1.2],SR:[-.7,.7,0],LF:[.13,.07,.03]},'out'],[.36,{hp:[0,-.15,-.13],hr:[.25,0,0],tr:[.55,-.1,0],hd:[.1,.1,0],LH:[.05,.13,.27],RH:[-.31,.0,.12],WR:[1.0,0,.5],SR:[.15,.05,0],LF:[.13,0,.13],RF:[-.13,0,-.2]},'io'],[.95,{hp:[0,-.145,-.12],tr:[.5,-.1,0],hd:[0,.15,0]},'io'],[1.5,'*','io']] },
  block:{ keys:[[0,{}],[.16,{hp:[0,-.07,-.03],tr:[.12,-.35,0],LH:[.04,.17,.3],SR:[-.05,-.05,0]},'out'],[.6,{},'lin'],[.9,'*','io']] } },
 wizard:{
  cast:{ hold:.62, hit:.80, keys:[[0,{}],[.32,{hp:[0,-.015,-.04],hr:[0,-.25,0],tr:[-.2,-.3,0],hd:[-.3,.4,0],RH:[-.2,.36,.1],WR:[-.18,0,.2],LH:[.17,.2,.24]},'io'],[.62,{hp:[0,.0,-.06],tr:[-.3,-.36,0],hd:[-.38,.45,0],RH:[-.2,.41,.05],WR:[-.38,0,.24],LH:[.15,.24,.25]},'io'],
   [.78,{hp:[0,-.05,.13],hr:[.05,.3,0],tr:[.34,.4,0],hd:[-.32,-.3,0],RH:[-.05,.17,.34],WR:[1.12,0,-.05],LH:[.33,.1,-.03]},'in'],[1.0,{hp:[0,-.055,.14],RH:[-.05,.15,.35],WR:[1.2,0,-.05]},'out'],[1.2,{},'lin'],[1.65,'*','io']] },
  jab:{ hold:.26, hit:.38, keys:[[0,{}],[.26,{hp:[0,-.01,-.08],hr:[0,-.3,0],tr:[-.2,-.35,0],hd:[-.1,.4,0],RH:[-.26,.22,-.04],WR:[.5,0,.1],LH:[.2,.14,.2]},'io'],[.38,{hp:[0,-.05,.16],hr:[.05,.3,0],tr:[.34,.4,0],hd:[-.3,-.35,0],RH:[-.03,.13,.37],WR:[1.45,0,0],LH:[.33,.1,-.03]},'in'],[.56,{},'lin'],[.95,'*','io']] },
  raise:{ hit:.32, keys:[[0,{}],[.32,{hp:[0,.012,0],tr:[-.14,0,0],hd:[-.42,-.1,0],RH:[-.22,.41,.08],WR:[-.08,0,.1],LH:[.27,.36,.1]},'back'],[.72,{},'lin'],[1.1,'*','io']] },
  block:{ keys:[[0,{}],[.13,{hp:[0,-.04,-.06],tr:[.08,-.25,0],hd:[-.1,.2,0],LH:[.05,.26,.34],RH:[-.27,.3,.12],WR:[-.1,0,.1]},'out'],[.62,{},'lin'],[.95,'*','io']] },
  dodge:{ keys:[[0,{}],[.13,{hp:[.13,-.03,-.09],hr:[0,.2,-.08],tr:[-.1,.3,-.28],hd:[-.1,-.2,.1],LH:[.33,.2,.06]},'out'],[.3,{},'lin'],[.6,'*','io']] },
  hit:{ keys:[[0,{}],[.07,{hp:[0,-.02,-.13],hr:[-.14,0,0],tr:[-.42,-.3,-.14],hd:[-.45,-.15,-.16],LH:[.35,.21,.06],RH:[-.35,.12,.03],WR:[-.25,0,.42]},'out'],[.26,{hp:[0,-.06,-.14],hr:[.1,0,0],tr:[.24,-.15,-.05],hd:[-.12,-.2,.06],LH:[.05,.02,.24],RH:[-.26,.09,.2],WR:[.2,0,.1]},'io'],[.55,{hp:[0,-.05,-.1]},'io'],[.95,'*','io']] },
  blast:{ keys:[[0,{}],[.1,{hp:[0,0,-.18],hr:[-.22,0,0],tr:[-.55,0,-.12],hd:[-.5,0,-.15],LH:[.37,.26,0],RH:[-.37,.24,0],WR:[-.4,0,.8]},'out'],[.4,{hp:[0,-.09,-.13],hr:[.16,0,0],tr:[.5,0,0],hd:[.15,0,0],LH:[.04,.05,.25],RH:[-.24,.12,.22],WR:[.3,0,.05]},'io'],[.95,{},'lin'],[1.5,'*','io']] } } };
for(const who in CLIPS) for(const c of Object.values(CLIPS[who])){ let cur=BASE[who]; c.keys=c.keys.map(([t,o,e])=>[t,cur=o==='*'?BASE[who]:pose(cur,o),EASE[e||'io']]); c.dur=c.keys.at(-1)[0]; }
function sample(c,t,out){ const K=c.keys; let i=0; while(i<K.length-2&&t>K[i+1][0]) i++; const [a,A]=K[i], [b,B,e]=K[i+1], k=e(Math.min(1,Math.max(0,(t-a)/(b-a)))); for(let j=0;j<NP;j++) out[j]=A[j]+(B[j]-A[j])*k; return out; }

const _v=V(0,0,0), _w=V(0,0,0), _x=V(0,0,0), _y=V(0,0,0), _z=V(0,0,0), _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _e=new THREE.Euler();
class Rig{
 constructor(kind,scale){ this.kind=kind; const M=kind==='fighter'?fighterModel():wizardModel(); this.M=M; this.b={}; this.piv={}; this.root=new THREE.Group(); this.lean=new THREE.Group(); this.turn=new THREE.Group(); this.fall=new THREE.Group(); this.root.add(this.lean); this.lean.add(this.turn); this.turn.add(this.fall); this.turn.scale.set(kind==='wizard'?-scale:scale,scale,scale); this.lean.rotation.x=-.26;
  const bones=M.bones.map(n=>{ const b=new THREE.Bone(); b.position.set(...M.piv[n]); this.b[n]=b; this.piv[n]=V(...M.piv[n]); return b; });
  this.mat=glassMat({glow:.5}); this.mesh=new THREE.SkinnedMesh(M.geo,this.mat); bones.forEach(b=>this.mesh.add(b)); this.mesh.updateMatrixWorld(true); const sk=new THREE.Skeleton(bones); this.mesh.bind(sk); this.hull=new THREE.SkinnedMesh(M.geo,hullMat(.0098)); this.hull.bind(sk,this.mesh.bindMatrix); this.mesh.castShadow=true; this.mesh.receiveShadow=true; for(const m of [this.mesh,this.hull]){ m.frustumCulled=false; this.fall.add(m); }
  this.p=Float32Array.from(BASE[kind]); this.from=Float32Array.from(this.p); this.tmp=new Float32Array(NP); this.fade=1; this.fadeT=.12; this.clip=null; this.t=0; this.time=kind==='fighter'?.4:2.1; this.yaw=0; this.yawTo=0; this.walk=0; this.lie=0; this.lieTo=0; this.hold=null; this.phase=0; this.shake=0; this.breath=1;
  const S=(b,par,dir,k,d,o={})=>({b,par,dir:V(...dir),len:V(...dir).length(),k,d,p:null,v:V(0,0,0),...o});
  this.springs=kind==='fighter'?[S('cape1','torso',[0,-.19,-.05],85,11,{back:1,max:.055}),S('cape2','cape1',[0,-.19,-.05],60,8.5,{back:1,max:.065}),S('cape3','cape2',[0,-.22,-.05],46,7,{back:1,max:.09}),S('plume1','head',[0,.13,-.1],150,11,{max:.05}),S('plume2','plume1',[0,-.1,-.17],80,7,{max:.09})]
   :[S('hem','hip',[0,-.34,0],120,12,{max:.09}),S('cloak1','torso',[0,-.19,-.05],95,12,{back:1,max:.07}),S('cloak2','cloak1',[0,-.19,-.05],66,9,{back:1,max:.085}),S('cloak3','cloak2',[0,-.21,-.05],50,7.5,{back:1,max:.1}),S('beard','head',[0,-.33,.08],120,10,{max:.12}),S('hat1','head',[0,.2,-.06],190,12,{max:.045}),S('hat2','hat1',[-.14,.06,-.02],95,6.5,{max:.08})]; }
 // hold: stop at this second of the clip and wait there, until release
 play(name,fade=.07,hold=null){ this.from.set(this.p); this.fade=0; this.fadeT=fade; this.clip=name?CLIPS[this.kind][name]:null; this.name=name; this.t=0; this.hold=hold; return this.clip?this.clip.dur:0; }
 release(at){ this.hold=null; if(at!==undefined&&this.clip&&this.t<at) this.t=at; }
 place(b,par,q){ // b keeps its place on par; q is its own extra turn
  const B=this.b[b], A=this.b[par]; B.position.copy(this.piv[b]).sub(this.piv[par]).applyQuaternion(A.quaternion).add(A.position); B.quaternion.copy(A.quaternion); if(q) B.quaternion.multiply(q); return B; }
 eul(s,p=this.p){ return _q.setFromEuler(_e.set(p[s],p[s+1],p[s+2],'YXZ')); }
 limb(up,low,from,to,l1,l2,pole){ const U=this.b[up], L=this.b[low]; _v.subVectors(to,from); let d=_v.length(); const m=(l1+l2)*.999; if(d>m){ _v.multiplyScalar(m/d); to.copy(from).add(_v); d=m; } _v.divideScalar(d||1); const a=(l1*l1-l2*l2+d*d)/(2*d), h=Math.sqrt(Math.max(0,l1*l1-a*a)); _w.copy(pole).addScaledVector(_v,-pole.dot(_v)).normalize(); const kn=_x.copy(from).addScaledVector(_v,a).addScaledVector(_w,h).clone();
  this.aim(U,from,kn,_w); this.aim(L,kn,to,_w); return kn; }
 aim(B,a,b,pole){ B.position.copy(a); _y.subVectors(a,b).normalize(); _z.copy(pole).addScaledVector(_y,-pole.dot(_y)).normalize().negate(); if(this.legs) _z.negate(); _x.crossVectors(_y,_z); _m.makeBasis(_x,_y,_z); B.quaternion.setFromRotationMatrix(_m); }
 update(dt,calm){ this.time+=dt; const T=this.time, p=this.p, f=this.kind==='fighter';
  if(this.clip){ this.t+=dt; if(this.hold!==null&&this.t>this.hold) this.t=this.hold; sample(this.clip,this.t,this.tmp); if(this.t>=this.clip.dur){ this.clip=null; } } else this.tmp.set(BASE[this.kind]);
  // walking: feet stay planted while the body passes over them
  if(this.walk>0){ this.phase+=dt*this.walk; const o=this.tmp; for(const [s,off] of [[SLOT.LF,0],[SLOT.RF,.5]]){ const u=(this.phase+off)%1, st=.56; let z,y=0; if(u<st) z=.21-.42*u/st; else { const k=(u-st)/(1-st); z=-.21+.42*EASE.io(k); y=Math.sin(k*PI)*.1; } o[s+2]=z; o[s+1]=y; o[s===SLOT.LF?30:31]=u<st?0:.5*Math.sin((u-st)/(1-st)*PI); } const c=this.phase*2*PI;
   o[1]+=f?-.012+.022*Math.cos(c*2):.016*Math.cos(c*2); o[SLOT.tr]+=.1; o[SLOT.tr+1]+=.16*Math.sin(c); o[SLOT.hr+2]+=.05*Math.sin(c); o[SLOT.hd+1]-=.12*Math.sin(c); o[SLOT.RH+2]+=.05*Math.sin(c); o[SLOT.LH+2]-=.04*Math.sin(c); o[SLOT.WR]+=.07*Math.sin(c*2); }
  // breathing, never quite still
  const br=(this.clip?.35:1)*(calm?.4:1); { const o=this.tmp, s=Math.sin(T*2.1), s2=Math.sin(T*2.1-.7), l=Math.sin(T*.63); o[1]+=(-.004+.006*s)*br; o[SLOT.tr]+=-.022*s*br; o[SLOT.hd]+=.02*s2*br; o[SLOT.hd+1]+=.14*l*br*(Math.abs(l)>.3?1:.4); o[SLOT.LH+1]+=.009*s2*br; o[SLOT.RH+1]+=.010*s2*br; o[SLOT.WR]+=.03*s2*br; o[SLOT.WR+2]+=.025*Math.sin(T*1.1)*br; }
  if(this.fade<1){ this.fade=Math.min(1,this.fade+dt/this.fadeT); const k=EASE.io(this.fade); for(let i=0;i<NP;i++) p[i]=this.from[i]+(this.tmp[i]-this.from[i])*k; } else p.set(this.tmp);
  let dy=this.yawTo-this.yaw; this.yaw+=dy*Math.min(1,dt*11); this.turn.rotation.y=this.yaw; if(this.lie!==this.lieTo){ const d=this.lieTo-this.lie, q=dt/(d>0?.42:.3); this.lie=Math.abs(d)<=q?this.lieTo:this.lie+Math.sign(d)*q; } { const l=this.lie*this.lie*(3-2*this.lie); this.fall.rotation.x=-1.32*l; this.fall.position.set(0,.1*l,.42*l); }
  const b=this.b, hip=b.hip; hip.position.copy(this.piv.hip); hip.position.x+=p[0]; hip.position.y+=p[1]; hip.position.z+=p[2]; hip.quaternion.copy(this.eul(SLOT.hr));
  this.place('torso','hip',this.eul(SLOT.tr)); this.place('head','torso',this.eul(SLOT.hd));
  const tq=b.torso.quaternion, tp=b.torso.position, sh=(s,o)=>o.set(this.M.sh[0]*s,this.M.sh[1],0).sub(this.piv.torso).applyQuaternion(tq).add(tp), hand=(s,o)=>o.set(p[s],p[s+1],p[s+2]).applyQuaternion(tq).add(tp);
  this.legs=0; const po=V(0,0,0); this.limb('uaL','faL',sh(1,V(0,0,0)),hand(SLOT.LH,this.hL??=V(0,0,0)),...this.M.arm,po.set(.75,-.55,-.45).applyQuaternion(tq)); this.limb('uaR','faR',sh(-1,V(0,0,0)),hand(SLOT.RH,this.hR??=V(0,0,0)),...this.M.arm,po.set(-.75,-.55,-.45).applyQuaternion(tq));
  b.weapon.position.copy(this.hR); b.weapon.quaternion.setFromEuler(_e.set(p[18],p[19],p[20],'XYZ'));
  if(f){ b.shield.quaternion.setFromEuler(_e.set(p[21],p[22],p[23],'YXZ')); b.shield.position.copy(this.hL).add(_v.set(.02,-.015,.075).applyQuaternion(b.shield.quaternion)); this.legs=1; for(const [s,S,F] of [[1,'L',SLOT.LF],[-1,'R',SLOT.RF]]){ const h=V(.088*s,.35,0).sub(this.piv.hip).applyQuaternion(hip.quaternion).add(hip.position), ft=V(p[F],p[F+1]+.045,p[F+2]); this.limb('th'+S,'sh'+S,h,ft,...this.M.leg,po.set(.12*s,0,1)); b['ft'+S].position.copy(ft); b['ft'+S].quaternion.setFromEuler(_e.set(p[S==='L'?30:31],s*.22,0)); } }
  // springs, in world space so that moving the figure moves the cloth
  this.root.updateMatrixWorld(true); const W=this.fall.matrixWorld, Wi=_m.clone().copy(W).invert(); const n=Math.max(1,Math.ceil(dt/.012)), h=dt/n;
  for(const s of this.springs){ const B=this.place(s.b,s.par); const rest=_v.copy(s.dir).applyQuaternion(B.quaternion).add(B.position).applyMatrix4(W).clone(); if(!s.p){ s.p=rest.clone(); } if(dt>0) for(let i=0;i<n;i++){ s.v.addScaledVector(_w.subVectors(rest,s.p),s.k*h); s.v.x+=Math.sin(T*1.7+s.k)*.12*h; s.v.multiplyScalar(Math.exp(-s.d*h)); s.p.addScaledVector(s.v,h); }
   const loc=_w.copy(s.p).applyMatrix4(Wi).sub(B.position); const iq=B.quaternion.clone().invert(); loc.applyQuaternion(iq); if(s.back&&loc.z>s.dir.z+.02) loc.z=s.dir.z+.02; if(s.max){ _x.subVectors(loc,s.dir); if(_x.length()>s.max) loc.copy(s.dir).add(_x.setLength(s.max)); } loc.normalize(); _q.setFromUnitVectors(_y.copy(s.dir).normalize(),loc); B.quaternion.multiply(_q); s.p.copy(loc.multiplyScalar(s.len).applyQuaternion(B.quaternion.clone().multiply(_q.invert())).add(B.position).applyMatrix4(W)); }
 }
 point(b,v,out=V(0,0,0)){ const B=this.b[b]; return out.copy(v).applyQuaternion(B.quaternion).add(B.position).applyMatrix4(this.fall.matrixWorld); }
 // back to standing still, for a new fight
 reset(){ this.clip=null; this.hold=null; this.walk=0; this.lie=this.lieTo=0; this.p.set(BASE[this.kind]); this.from.set(this.p); this.fade=1; this.yaw=this.yawTo; for(const s of this.springs){ s.p=null; s.v.set(0,0,0); } this.mat.userData.u.uHit.value=0; } }
