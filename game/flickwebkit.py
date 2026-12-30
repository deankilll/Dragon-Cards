# dragonflicker.mjs ו-dicewin.mjs ב-WebKitGTK (המנוע של Safari, לא Safari עצמו): קרב דרקון מלא במהירות רגילה, וחלון הקובייה בקרב 5
# xvfb-run -a /usr/bin/python3.12 flickwebkit.py [dragon|dice] [390x844|1440x900]. ‏dragon כ-2 דקות, ‏dice פחות מדקה
import sys, os, json, re, time, tempfile, shutil
what=sys.argv[1] if len(sys.argv)>1 else 'dragon'; size=sys.argv[2] if len(sys.argv)>2 else '390x844'; W,H=map(int,size.split('x')); HERE=os.path.dirname(os.path.abspath(__file__))
import gi; gi.require_version('Gtk','3.0'); gi.require_version('WebKit2','4.1'); from gi.repository import Gtk, WebKit2, GLib
ver=re.search(r"version:'([^']+)'",open(HERE+'/src/registry.js').read()).group(1); lib=re.sub(r'export const','const',open(HERE+'/flickcase.mjs').read()); nxt=5 if what=='dragon' else 4
MAIN=lib+'''
const nap=ms=>new Promise(r=>setTimeout(r,ms)), $=s=>document.querySelector(s); window.onerror=m=>{ window.ERR=m; }; PLAY(5); WATCH(); WINDOW(); $('#j2').click(); $('.story .fight').click(); const t0=Date.now(), LIM=%d; let Z=0;
while(Date.now()-t0<LIM){ await nap(120); if(%s){ const S=DC.ui.S, V=DC.ui.V; if(DC.ui.state?.().ready&&!$('.react')){ const E=DC.duo.engine, z=S.zones.find(z=>S.p[z.src]?.side&&DC.duo.zones[z.id]?.fall==='fire'); if(z){ const L=E.cellsOf(z.cells).filter(q=>S.p.every(P=>P.pos!==q||!P.side)&&!S.pillars.includes(q)), H=S.p.map((P,i)=>i).filter(i=>!S.p[i].side&&S.p[i].hp>0); if(L.length>=H.length&&!Z){ Z=1; H.forEach((i,k)=>{ for(const G of [S,V]) G.p[i].pos=L[k]; }); DC.ui.redraw(); } if(Z){ for(const i of H) S.p[i].r=0; $('.endb').click(); continue; } } else Z=0; } } if(window.play1()==='end') break; }
return JSON.stringify({ err:window.ERR||null, sec:(Date.now()-t0)/1000|0, w:innerWidth, FL, WN });''' % (170000 if what=='dragon' else 45000,'false' if what=='dragon' else 'true')
tmp=tempfile.mkdtemp(prefix='dc-fk-'); st={'n':0,'r':None}
dm=WebKit2.WebsiteDataManager(base_data_directory=tmp+'/d',base_cache_directory=tmp+'/c'); v=WebKit2.WebView(web_context=WebKit2.WebContext(website_data_manager=dm)); w=Gtk.Window(); w.set_default_size(W,H); w.add(v); w.show_all()
def done(o,r):
    try: st['r']=json.loads(v.call_async_javascript_function_finish(r).to_string())
    except Exception as e: st['r']={'err':str(e)}
    Gtk.main_quit()
def ch(o,e):
    if e!=WebKit2.LoadEvent.FINISHED: return
    st['n']+=1
    if st['n']==1: v.call_async_javascript_function(lib+f"FAST({nxt}); setTimeout(()=>location.reload(),50);",-1,None,None,None,None,None)
    elif st['n']==2: v.call_async_javascript_function(MAIN,-1,None,None,None,None,done)
v.connect('load-changed',ch); v.load_uri('file://'+HERE+f'/dragon-cards-{ver}.html'); GLib.timeout_add_seconds(200,Gtk.main_quit); Gtk.main(); shutil.rmtree(tmp,ignore_errors=True)
r=st['r'] or {'err':'timeout'}; bad=n=0
def ok(x,t):
    global bad,n; n+=1
    if not x: bad+=1; print('✕',size,what,t)
ok(not r.get('err'),r.get('err'))
if 'FL' in r:
    F,D=r['FL'],r['WN']; ok(r['w']==W,f"רוחב {r['w']}")
    if what=='dragon': print(size,f"{r['sec']} שניות, פריימים {F['frames']} (הארוך {F['max']:.0f}ms), דרקון {'>'.join(F['add'])}, רקע {F['lair']}, קפיצות {len(F['jumps'])}, רעידות {F['shakes']}, הבזקים {F['hits']}"); ok(F.get('over') is not None,'הקרב לא נגמר'); ok(F['add']==['sit','dive','lean'],'דרקון '+str(F['add'])); ok(F['lair']==1,'רקע'); ok(not F['jumps'],'קפץ '+str(F['jumps'][:4])); ok(not F['empty'],'פריים בלי דרקון'); ok(W>=900 or len(F['geo'])==1,'הלוח זז '+str(F['geo']))
    R=D['runs']; two=[x for x in R if len(x['names'])>1 and all(y.endswith(' Save') for y in x['names'])]; print(size,f'חלונות {len(R)}, כמה דמויות באותו חלון {len(two)}'); ok(len(R)>4,'מעט חלונות'); ok(not any(x['moved'] for x in R),'שורה זזה '+str([x['moved'] for x in R if x['moved']][:3])); ok(not any(x['other'] for x in R) and not D['bigs'],'עוד הודעה '+str([x['other'] for x in R if x['other']][:3]+D['bigs'])); ok(what=='dragon' or two,'האש על שניים בחלון אחד')
print(size,what,f'{bad} נכשלו' if bad else f'{n} בדיקות עברו (WebKitGTK)'); sys.exit(1 if bad else 0)
