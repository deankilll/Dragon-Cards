# הגרירה (0.23) ב-WebKitGTK (המנוע של Safari, לא Safari עצמו): אירועי pointer מלאכותיים, לא אצבע אמיתית. חצי דקה.
# xvfb-run -a /usr/bin/python3.12 dragwebkit.py [390x844|1280x800]
import sys, os, json, re, tempfile, shutil
size=sys.argv[1] if len(sys.argv)>1 else '390x844'; W,H=map(int,size.split('x')); HERE=os.path.dirname(os.path.abspath(__file__))
import gi; gi.require_version('Gtk','3.0'); gi.require_version('WebKit2','4.1'); from gi.repository import Gtk, WebKit2, GLib
ver=re.search(r"version:'([^']+)'",open(HERE+'/src/registry.js').read()).group(1)
MAIN='''const nap=ms=>new Promise(r=>setTimeout(r,ms)), $=s=>document.querySelector(s), R=[], ok=(x,t)=>R.push([!!x,t]); window.onerror=m=>{ window.ERR=m; };
$('#duel').click(); await nap(200); $('#wold').click(); DC.speed=.05; const until=async f=>{ for(let i=0;i<200&&!f();i++) await nap(40); return !!f(); }, ready=()=>until(()=>{ $('.react .no')?.click(); return DC.ui.state?.().ready; }); await ready();
const mid=e=>{ const r=e.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2]; }, ev=(t,[x,y])=>(t==='pointerdown'?document.elementFromPoint(x,y):document.elementFromPoint(x,y)||document.body).dispatchEvent(new PointerEvent(t,{ bubbles:true, cancelable:true, composed:true, pointerId:1, isPrimary:true, pointerType:'touch', button:t==='pointermove'?-1:0, buttons:t==='pointerup'?0:1, clientX:x, clientY:y }));
const card=id=>{ const r=$(`.hand .card[data-id="${id}"]`).getBoundingClientRect(); return [r.left+14,r.top+r.height*.6]; }, cell=p=>mid($(`.cell[data-p="${p}"]`)), drag=async(id,to,end='pointerup')=>{ const a=card(id); ev('pointerdown',a); ev('pointermove',[a[0],a[1]-30]); for(let i=1;i<=8;i++){ ev('pointermove',[a[0]+(to[0]-a[0])*i/8,a[1]+(to[1]-a[1])*i/8]); await nap(16); } await nap(60); const seen={ on:!!$('.drag'), ring:!!$('.dring')&&!$('.dring').hidden, sheet:!!$('.sheet') }; ev(end,to); await nap(260); return seen; };
const S=()=>DC.ui.S, me=()=>S().p[0], n=()=>me().hand.length, foe=S().p[1].pos;
let k=n(), g=await drag('handaxe',[W/2,H-6]); ok(g.on,'הגרירה התחילה'); ok(n()===k&&!$('.drag'),'שחרור מעל היד: חוזר');
g=await drag('handaxe',cell(foe),'pointercancel'); ok(g.ring,'היריב מסומן'); ok(n()===k&&!$('.drag'),'pointercancel: חוזר');
g=await drag('handaxe',cell(foe)); await ready(); ok(n()===k-1&&me().b===0,'התקפה בגרירה'); k=n();
g=await drag('javelins',cell(foe)); await ready(); ok(n()===k-1&&me().a===0,'התקפה שנייה בגרירה'); k=n();
const c=card('heavy'); g=await drag('heavy',cell(foe)); ok(n()===k&&!$('.drag'),'קלף חסום: לא קורה כלום'); ok(!!$('.sheet'),'והסיבה מוצגת');
return JSON.stringify({ err:window.ERR||null, w:innerWidth, R });'''.replace('W/2','%d'%(W//2)).replace('H-6','innerHeight-6')
SEED='''const S=DC.engine.create({seed:5,first:0,cls:['fighter','wizard'],pillars:[],log:1}), P=S.p; P.forEach(Q=>{ Q.lvl=5; Q.started=1; Q.a=Q.b=Q.m=Q.r=1; Q.max=Q.hp=99; Q.hand=[]; Q.slots=5; }); P[0].hand=['heavy','handaxe','javelins']; P[0].pos=13; P[1].pos=5; S.turn=0; localStorage.setItem('dragon-cards-save',JSON.stringify({ v:DC.version, S:{ ...S, ev:[], stat:null }, ME:0, logs:[] })); setTimeout(()=>location.reload(),80);'''
tmp=tempfile.mkdtemp(prefix='dc-dg-'); st={'n':0,'r':None}
dm=WebKit2.WebsiteDataManager(base_data_directory=tmp+'/d',base_cache_directory=tmp+'/c'); v=WebKit2.WebView(web_context=WebKit2.WebContext(website_data_manager=dm)); w=Gtk.Window(); w.set_default_size(W,H); w.add(v); w.show_all()
def done(o,r):
    try: st['r']=json.loads(v.call_async_javascript_function_finish(r).to_string())
    except Exception as e: st['r']={'err':str(e)}
    Gtk.main_quit()
def ch(o,e):
    if e!=WebKit2.LoadEvent.FINISHED: return
    st['n']+=1
    if st['n']==1: v.call_async_javascript_function(SEED,-1,None,None,None,None,None)
    elif st['n']==2: v.call_async_javascript_function(MAIN,-1,None,None,None,None,done)
v.connect('load-changed',ch); v.load_uri('file://'+HERE+f'/dragon-cards-{ver}.html'); GLib.timeout_add_seconds(60,Gtk.main_quit); Gtk.main(); shutil.rmtree(tmp,ignore_errors=True)
r=st['r'] or {'err':'timeout'}; T=[[not r.get('err'),str(r.get('err'))],[r.get('w')==W,f"רוחב {r.get('w')}"]]+r.get('R',[]); bad=[t for x,t in T if not x]
for t in bad: print('✕',size,t)
print(size,f'{len(bad)} נכשלו' if bad else f'{len(T)} בדיקות גרירה עברו (WebKitGTK)'); sys.exit(1 if bad else 0)
