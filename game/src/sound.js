// צלילים שנוצרים בקוד עם Web Audio. שומע אירועים דרך DC.cues. מתחיל אחרי הנגיעה הראשונה.
(function(){
// הסט שמשחקים בו עכשיו (2 נגד 2 או הרגיל)
const dat=()=>DC.now||DC;
const KEY='dragon-cards-mute'; let ctx=null,out=null,muted=false; try{ muted=localStorage.getItem(KEY)==='1'; }catch(e){}
// מתכון = רשימת קולות. t: צליל [t, צורה, תדר התחלה, תדר סוף, אורך, עוצמה, השהיה, עלייה]. n: רעש [n, מסנן, התחלה, סוף, Q, אורך, עוצמה, השהיה, עלייה]
const t=(...a)=>['t',...a], n=(...a)=>['n',...a], up=(f,gap,len,v,w='triangle')=>f.map((x,i)=>t(w,x,x,len,v,i*gap,.008));
// לכל סוג: hit פגיעה, fly בדרך
const KIT={
  fire:{ fly:[n('bandpass',400,1500,.8,.26,.3,0,.08)], hit:[n('lowpass',1500,220,.5,.45,.6),t('sine',130,48,.28,.4),n('highpass',3200,3200,.7,.03,.12,.12),n('highpass',2600,2600,.7,.03,.1,.21),n('highpass',3600,3600,.7,.03,.08,.29)] },
  cold:{ fly:[t('sine',1500,2300,.22,.07,0,.06),n('highpass',4500,6000,.5,.2,.07,0,.06)], hit:[t('triangle',2093,1950,.3,.13),t('triangle',2794,2600,.26,.09,.04),t('sine',3520,3300,.24,.06,.09),n('highpass',3800,5200,.6,.13,.2)] },
  lightning:{ fly:[n('bandpass',3200,1200,1,.1,.25)], hit:[n('highpass',2200,700,.7,.16,.32),t('sawtooth',900,90,.14,.11),n('lowpass',900,200,.6,.32,.3,.05)] },
  thunder:{ fly:[n('lowpass',300,700,.6,.24,.3,0,.12)], hit:[t('sine',120,40,.5,.55),n('lowpass',900,110,.7,.62,.6),n('lowpass',500,120,.7,.4,.25,.16)] },
  force:{ fly:[t('sine',420,900,.2,.1,0,.05),t('sine',430,930,.2,.08,.02,.05)], hit:[t('sine',720,190,.24,.32),t('triangle',1080,285,.18,.12),n('bandpass',1800,600,1.2,.12,.18)] },
  necrotic:{ fly:[t('sine',300,180,.24,.16,0,.08)], hit:[t('triangle',208,92,.5,.28,0,.05),t('triangle',220,98,.5,.22,0,.05),n('lowpass',900,220,1.4,.45,.26,0,.12)] },
  acid:{ fly:[n('bandpass',700,1200,2,.2,.16,0,.08)], hit:[...[0,.06,.12].map((d,i)=>t('sine',180+i*70,420+i*90,.1,.22,d,.01)),n('highpass',3200,1800,.7,.4,.14,.02,.1)] },
  poison:{ fly:[n('bandpass',900,1500,2,.22,.16,0,.08)], hit:[...[0,.07,.13,.22].map((d,i)=>t('sine',240+i*50,540+i*70,.08,.2,d,.01)),n('bandpass',2600,1500,.8,.42,.16,.02,.1)] },
  radiant:{ fly:[t('sine',880,1760,.22,.08,0,.06),t('sine',1318,2637,.2,.05,.02,.06)], hit:[t('sine',1047,1047,.42,.15,0,.006),t('sine',1568,1568,.4,.11,.03,.006),t('sine',2093,2080,.36,.07,.06,.006),n('highpass',4200,3200,.6,.22,.14,0,.02),t('triangle',196,130,.2,.26)] },
  swarm:{ hit:[t('sawtooth',168,214,.5,.07,0,.1),t('sawtooth',181,158,.5,.06,.05,.1),n('bandpass',3800,2600,5,.5,.2,0,.12)] }, ward:{ hit:[...up([392,523,659,784],.07,.6,.1,'sine'),t('triangle',131,131,.6,.2,0,.03)] },
  slashing:{ fly:[n('bandpass',1400,3600,1.2,.15,.22,0,.05)], hit:[n('bandpass',5200,1700,1.1,.13,.4),t('triangle',2100,1700,.1,.045),n('lowpass',900,300,.6,.09,.42,.02)] },
  piercing:{ fly:[n('bandpass',2600,4200,2,.16,.2,0,.04)], hit:[n('highpass',3000,2200,.7,.05,.26),t('triangle',820,210,.1,.28),n('lowpass',1200,400,.6,.07,.3,.02)] },
  bludgeoning:{ fly:[n('lowpass',500,900,.7,.18,.25,0,.08)], hit:[t('sine',190,58,.18,.55),n('lowpass',1300,240,.7,.11,.6),t('triangle',320,130,.08,.2)] },
  heal:{ hit:up([523,659,784],.08,.34,.13,'sine') }, shield:{ hit:[t('triangle',587,575,.36,.2),t('sine',1180,1160,.3,.09),n('bandpass',2600,2000,2,.06,.26)] },
  tele:{ hit:[t('sine',320,1400,.24,.14,0,.04),n('bandpass',900,4200,1.4,.28,.16,0,.08),t('sine',1500,620,.2,.1,.2)] }, move:{ hit:[n('lowpass',620,260,.8,.07,.26),n('lowpass',520,240,.8,.06,.16,.1)] },
  psychic:{ fly:[t('sine',240,620,.24,.14,0,.08)], hit:[t('sawtooth',74,58,.6,.12,0,.05),t('sine',466,110,.55,.24,0,.03),t('sine',494,117,.55,.2,.02,.03),n('highpass',3000,1500,.8,.2,.14,.28)] },
  quake:{ hit:[t('sine',96,30,.62,.6),n('lowpass',1100,90,.7,.6,.62),n('bandpass',2200,500,.8,.22,.22,.05),n('lowpass',420,110,.7,.45,.26,.2)] }, mark:{ hit:[t('triangle',98,147,.5,.26,0,.12),t('sine',196,294,.5,.12,.04,.14),n('lowpass',300,900,.8,.45,.16,0,.2)] },
  bind:{ fly:[t('sine',300,620,.2,.12)], hit:[t('sine',620,300,.3,.16),t('triangle',930,450,.32,.08,.06)] },
  web:{ fly:[n('bandpass',1800,900,1.4,.18,.18,0,.05)], hit:[n('bandpass',2800,800,1.6,.18,.28),t('triangle',480,180,.12,.12)] },
  steal:{ hit:[n('highpass',4200,2400,.8,.07,.28),t('triangle',2350,2300,.12,.12,.07),t('triangle',2960,2900,.12,.1,.13),t('triangle',2637,2600,.2,.1,.2),n('bandpass',1500,3600,.9,.12,.16,.26,.03)] }, dash:{ hit:[n('bandpass',700,3400,1.1,.16,.34,0,.04),n('lowpass',700,240,.8,.07,.3,.13)] }, shade:{ hit:[t('sine',420,70,.3,.24,0,.03),n('lowpass',1400,180,1.2,.3,.34,0,.05),t('sine',90,240,.26,.2,.24,.05)] },
  hide:{ hit:[n('bandpass',2400,500,.9,.42,.3,0,.1),t('sine',330,196,.36,.1,.04,.08)] }, sneak:{ hit:[n('highpass',5200,2600,.8,.07,.3),n('highpass',5600,3000,.8,.07,.26,.08),t('triangle',1320,440,.16,.2,.08),t('sine',170,70,.2,.34,.08)] },
  buff:{ hit:up([440,660,880],.06,.24,.12) }, debuff:{ fly:[t('sine',500,360,.22,.12,0,.06)], hit:[t('triangle',392,233,.32,.17),t('sine',370,220,.32,.12,.03)] } };
const ONE={ unlock:[t('triangle',520,780,.16,.2),t('sine',1040,1560,.3,.14,.12)], boom:[t('sine',110,34,.42,.55),n('lowpass',700,120,.7,.34,.4)], miss:[n('bandpass',1700,520,.9,.17,.22,0,.05)], rattle:[n('bandpass',2500,1900,1.6,.035,.34),t('triangle',620,520,.03,.12)], land:[n('lowpass',1700,600,.8,.06,.42),t('triangle',260,150,.08,.24)],
  nat20:up([1047,1319,1568],.07,.4,.13), nat1:[t('triangle',220,138,.4,.24),t('sine',165,104,.45,.2,.06)], crit:[t('sine',150,46,.32,.5),t('triangle',1047,1047,.4,.11,.02),t('triangle',1568,1568,.4,.09,.07),n('highpass',2600,1600,.7,.14,.18)],
  cover:[t('triangle',340,260,.16,.28),n('lowpass',2000,500,.8,.1,.45),n('highpass',2400,2400,.7,.04,.1,.09)], slot:[t('sine',880,1320,.18,.12,0,.02),t('sine',1760,1980,.16,.05,.06)], stamina:[n('bandpass',500,1100,.8,.16,.24,0,.06),t('triangle',196,294,.14,.18)],
  card:[n('bandpass',1500,4000,.9,.1,.22,0,.03)], turn:[t('sine',587,587,.24,.15,0,.01),t('sine',880,880,.34,.13,.11,.01)], level:up([523,659,784,1047],.085,.38,.13), hold:[t('sine',392,392,.2,.16,0,.01),t('sine',587,587,.3,.14,.1,.01)], lost:[t('triangle',740,185,.3,.18),n('highpass',4200,2600,.7,.16,.16),n('highpass',5200,5200,.7,.05,.1,.12)],
  over:[n('lowpass',800,150,.7,.4,.45,.12,.02),t('sine',140,44,.4,.45,.12)], win:[...up([523,659,784],.12,.3,.14),...up([1047,1319,1568],.02,.95,.09).map(x=>{ x[6]+=.38; return x; })], lose:[t('triangle',392,392,.34,.15,0,.02),t('triangle',311,311,.34,.15,.22,.02),t('triangle',262,247,.9,.17,.44,.02)] };
const recipe=(id,part)=>KIT[id]?KIT[id][part||'hit']||KIT.force.fly:ONE[id];
// ---------- השמעה ----------
// שרשרת אחת לכולם: עוצמה כללית, ואז Compressor שמונע קפיצות כשכמה צלילים חופפים
function chain(c){ const g=c.createGain(), k=c.createDynamicsCompressor(); g.gain.value=.6; k.threshold.value=-18; k.ratio.value=8; k.attack.value=.003; k.release.value=.16; g.connect(k); k.connect(c.destination); return g; }
const beds=new WeakMap(); function noise(c){ let b=beds.get(c); if(!b){ b=c.createBuffer(1,c.sampleRate,c.sampleRate); const d=b.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1; beds.set(c,b); } return b; }
function voice(c,to,at,x,vol,tune){ const T=x[0]==='t', [f0,f1]=[x[2]*tune,x[3]*tune], [len,v,d=0,a=.004]=x.slice(T?4:5), s=at+d, g=c.createGain(), src=T?c.createOscillator():c.createBufferSource(); let last=src;
  if(T) src.type=x[1]; else { src.buffer=noise(c); src.loop=true; last=c.createBiquadFilter(); last.type=x[1]; last.Q.value=x[4]; src.connect(last); }
  const fq=last.frequency; fq.setValueAtTime(f0,s); fq.exponentialRampToValueAtTime(f1,s+len); g.gain.setValueAtTime(0,s); g.gain.linearRampToValueAtTime(v*vol,s+a); g.gain.exponentialRampToValueAtTime(.0004,s+Math.max(len,a+.02)); g.gain.setValueAtTime(0,s+Math.max(len,a+.02)+.01);
  last.connect(g); g.connect(to); T?src.start(s):src.start(s,Math.random()*.4); src.stop(s+len+.06); }
const lay=(c,to,at,r,vol,tune=1)=>{ for(const x of r) voice(c,to,at,x,vol,tune); };
let lastAt={}, loudAt=-1, heard={};
const LOUD=.35;
// vol: 0 עד 1. אותו צליל לא חוזר תוך 45ms, ושני צלילים חזקים צמודים: השני בחצי עוצמה
function play(id,vol=1,part){ const r=recipe(id,part), key=id+(part||''); if(!r) return; heard[key]=(heard[key]||0)+1; if(muted||!ctx||ctx.state!=='running') return; const now=ctx.currentTime; if(now-(lastAt[key]??-1)<.045) return; lastAt[key]=now;
  if(vol*Math.max(...r.map(x=>x[x[0]==='t'?5:6]))>=LOUD){ if(now-loudAt<.12) vol*=.5; loudAt=now; } lay(ctx,out,now+.005,r,vol,.96+Math.random()*.08); }
// iPhone: נפתח רק מתוך נגיעה, ונעצר כשעוברים לאפליקציה אחרת. ambient = לא עוצר מוזיקה של אפליקציה אחרת
function wake(){ if(muted) return; const C=window.AudioContext||window.webkitAudioContext; if(!C) return; if(ctx&&ctx.state==='closed') ctx=null;
  if(!ctx){ try{ if(navigator.audioSession) navigator.audioSession.type='ambient'; }catch(e){} try{ ctx=new C(); out=chain(ctx); lastAt={}; loudAt=-1; }catch(e){ ctx=null; return; } } if(ctx.state!=='running') ctx.resume().catch(()=>{}); }
for(const k of ['pointerdown','pointerup','touchend','click','keydown']) addEventListener(k,()=>{ if(!ctx||ctx.state!=='running') wake(); },{capture:true,passive:true});
const back=()=>{ if(!ctx) return; if(document.hidden) ctx.suspend().catch(()=>{}); else if(!muted) ctx.resume().catch(()=>{}); };
document.addEventListener('visibilitychange',back); addEventListener('pageshow',back); addEventListener('focus',back);
// ---------- איזה צליל לכל אירוע ----------
const far=(w,v)=>w===v.me?1:.75, ON={
  turn(e,v){ if(e.w===v.me) play('turn'); }, level(e,v){ play('level',e.w===v.me?1:.35); }, draw(){},
  play(e,v){ play('card',far(e.w,v)); const c=dat().cards[e.id]; if(c.s) play(dat().classes[c.cls].slots.kind||'slot',far(e.w,v)); }, react(e,v){ ON.play(e,v); },
  rattle(e){ play('rattle',e.big?1:.7); }, thud(e){ play('land',e.big?.8:.5); }, land(e){ if(e.r===20||e.crit) play('nat20'); else if(e.r===1) play('nat1'); play('land',e.big?1:.7); },
  fly(e){ if(e.melee){ if(!e.miss) return; play('miss'); } else play(e.miss?'miss':e.kind,1,e.miss?undefined:'fly'); },
  dmg(e){ const t=e.tier||DC.impact.tiers[1], v=t.vol*(e.weak?DC.impact.weak.vol:1); play(e.type,v); if(e.crit) play('crit'); else if(t.wave) play('boom',e.weak?.6:1); }, blocked(){ play('shield'); }, cut(){ play('shield',.8); }, image(){ play('miss'); }, pillar(){ play('cover'); },
  heal(){ play('heal'); }, st(e){ play(DC.cues.state(dat().statuses[e.id]),.8); }, gain(){ play('buff'); }, ward(){ play('ward'); }, move(e){ play({ tele:'tele', shade:'shade', slip:'dash' }[e.how]||'move',e.how==='walk'||e.how==='dash'?.7:1); },
  newzone(e){ play(dat().zones[e.id].look||dat().zones[e.id].type||'web'); }, fall(e){ play(dat().zones[e.id].fall||'bludgeoning',1.1); }, sneak(){ play('sneak'); }, discard(){ play('steal'); }, topple(){ play('cover'); play('bludgeoning'); }, collapse(){ play('over'); play('bludgeoning',.8); }, hold(){ play('hold'); }, lost(){ play('lost'); }, over(){ play('over'); }, finale(e){ play(e.win?'win':'lose'); } };
DC.cues.hear((k,e,v)=>{ ON[k]&&ON[k](e,v); });
DC.sound={ kinds:Object.keys(KIT), list:Object.keys(ONE), play, get heard(){ return heard; }, get state(){ return ctx?ctx.state:'none'; }, get muted(){ return muted; },
  toggle(){ muted=!muted; try{ localStorage.setItem(KEY,muted?'1':'0'); }catch(e){} if(muted){ if(ctx) ctx.suspend().catch(()=>{}); } else { wake(); play('turn'); } return muted; },
  // לבדיקות: מנגן רשימה [צליל, זמן, עוצמה, חלק] לתוך buffer ומחזיר את הדגימות
  async render(l,sec=1.6){ const c=new OfflineAudioContext(1,sec*44100,44100), g=chain(c); for(const [id,at=0,vol=1,part] of l) lay(c,g,at,recipe(id,part),vol); return (await c.startRendering()).getChannelData(0); } };
})();
