# האתר ב-WebKitGTK (המנוע של Safari, לא Safari עצמו): אופליין, רשת תקועה, מעבר גרסה והעברת התקדמות. כל פתיחה היא תהליך חדש עם אותו אחסון
# apt-get install python3-gi gir1.2-webkit2-4.1 xvfb ; xvfb-run -a /usr/bin/python3.12 sitewebkit.py [390x844|1280x800] [port]
import sys, os, json, time, subprocess, tempfile, shutil, urllib.request
size=(sys.argv[1] if len(sys.argv)>1 else '390x844'); W,H=map(int,size.split('x')); PORT=int(sys.argv[2]) if len(sys.argv)>2 else 45610+W%97; HERE=os.path.dirname(os.path.abspath(__file__))
URL=f'https://localhost:{PORT}/Dragon-Cards/'
def child(prof,script):
    import gi; gi.require_version('Gtk','3.0'); gi.require_version('WebKit2','4.1'); from gi.repository import Gtk, WebKit2, GLib
    dm=WebKit2.WebsiteDataManager(base_data_directory=prof+'/d',base_cache_directory=prof+'/c'); dm.set_tls_errors_policy(WebKit2.TLSErrorsPolicy.IGNORE); dm.set_network_proxy_settings(WebKit2.NetworkProxyMode.NO_PROXY,None)
    v=WebKit2.WebView(web_context=WebKit2.WebContext(website_data_manager=dm)); w=Gtk.Window(); w.set_default_size(W,H); w.add(v); w.show_all(); t0=time.time(); st={'load':0}
    def end(x): print('RESULT'+json.dumps(x),flush=True); GLib.timeout_add(1200,Gtk.main_quit)
    def done(o,r):
        try: end({'ms':st['load'],'v':json.loads(v.call_async_javascript_function_finish(r).to_string())})
        except Exception as e: end({'err':str(e),'ms':st['load']})
    def ch(o,e):
        if e==WebKit2.LoadEvent.FINISHED and not st['load']:
            st['load']=int((time.time()-t0)*1000)
            v.call_async_javascript_function(PRE+script,-1,None,None,None,None,done)
    v.connect('load-changed',ch); v.connect('load-failed',lambda *a:(end({'err':'load failed'}),True)[1]); v.load_uri(URL); GLib.timeout_add_seconds(40,lambda:end({'err':'timeout'})); Gtk.main()
PRE='''const nap=ms=>new Promise(r=>setTimeout(r,ms)), $=s=>document.querySelector(s), until=async(f,t='')=>{ for(let i=0;i<500;i++){ const x=await f(); if(x) return x; await nap(40); } throw Error('timeout '+t+f); };
const tap=async s=>(await until(()=>$(s))).click(), ready=()=>until(()=>{ $('.react .no')?.click(); return DC.ui.state?.().ready; }), units=()=>JSON.stringify(DC.ui.S.p.map(q=>[q.cls,q.pos,q.hp,q.hand])), ver=()=>$('.ver').textContent;
const round=async()=>{ DC.speed=.05; const r=DC.ui.S.round; await tap('.endb'); await until(()=>{ $('.react .no')?.click(); return DC.ui.S.round>r&&DC.ui.state().ready; }); return DC.ui.S.round>r; }; const cont=async()=>{ await tap('#duel'); await tap('#wold'); await ready(); };
const J=x=>JSON.stringify(x); await until(()=>$('.hm'));
'''
if len(sys.argv)>3 and sys.argv[3]=='child': child(sys.argv[4],open(sys.argv[5]).read()); sys.exit()
bad=n=0
def ok(x,t):
    global bad,n; n+=1
    if not x: bad+=1; print('✕',size,t,flush=True)
tmp=tempfile.mkdtemp(prefix='dc-wk-'); srv=subprocess.Popen(['node',HERE+'/siteserve.mjs',tmp+'/a',tmp+'/b',str(PORT)],stdout=subprocess.PIPE,text=True); srv.stdout.readline()
now=lambda m:urllib.request.build_opener(urllib.request.ProxyHandler({})).open(f'http://127.0.0.1:{PORT+1}/{m}',timeout=10).read()
def run(js):
    open(tmp+'/s.js','w').write(js); r=subprocess.run([sys.executable,__file__,size,str(PORT),'child',tmp+'/p',tmp+'/s.js'],capture_output=True,text=True); l=[x for x in r.stdout.splitlines() if x.startswith('RESULT')]
    x=json.loads(l[-1][6:]) if l else {'err':r.stderr[-300:]}
    if 'err' in x: ok(0,x['err'])
    return x.get('v'),x.get('ms',0)
try:
    NEW=json.loads('"'+open(HERE+'/src/registry.js').read().split("version:'")[1].split("'")[0]+'"')
    ok(run("await navigator.serviceWorker.ready; await until(async()=>(await (await caches.open('dragon-cards-0.21')).keys()).length>=5); await nap(300); return J(ver());")[0]=='v0.21','פתיחה ראשונה')
    now('off'); v,_=run("const w=ver(); await tap('#duel'); await tap('#next'); await tap('#go'); await tap('#ok'); await ready(); const r=await round(); return J([w,r,units(),innerWidth]);"); ok(v and v[:2]==['v0.21',True],'סבב בלי רשת'); was=v and v[2]; print(size,'רוחב בפועל',v and v[3])
    v,_=run("await cont(); return J(units());"); ok(v==was,'הקרב ממשיך אחרי סגירה בלי רשת')
    now('on')
    for m in ['hang','half']:
        now(m); v,ms=run("return J(ver());"); ok(v=='v0.21' and 2700<ms<7000,f'{m}: {v} אחרי {ms}ms'); now('off'); now('on')
    now('hang'); v,_=run("await cont(); const r=await round(); return J([r,units()]);"); ok(v and v[0],'סבב ברשת תקועה'); mid=v and v[1]; now('off'); now('on')
    now('junk'); ok(run("return J(ver());")[0]=='v0.21','דף זר: מהמכשיר')
    now('ok'); now('new'); v,_=run(f"await caches.open('tab-v1'); const k=await until(async()=>{{ const k=await caches.keys(); return k.includes('dragon-cards-{NEW}')&&!k.includes('dragon-cards-0.21')&&k; }}); const w=ver(); await cont(); const u=units(); return J([w,k.sort(),u]);"); ok(v and v[0]=='v'+NEW,'הגרסה החדשה בפתיחה הראשונה'); ok(v and v[1]==['dragon-cards-'+NEW,'tab-v1'],f'caches {v and v[1]}'); ok(v and v[2]==mid,'השמירה עברה לגרסה החדשה')
    now('off'); ok(run("return J(ver());")[0]=='v'+NEW,'החדשה גם בלי רשת')
    v,_=run('''const all=()=>J(Object.entries(localStorage).sort()), full=all(), code=DC.site.code(); Object.keys(localStorage).forEach(k=>localStorage.removeItem(k)); const o=[];
await tap('#set'); await tap('#ppaste'); const t=await until(()=>$('.pcode')); o.push(getComputedStyle(t).webkitUserSelect||getComputedStyle(t).userSelect); t.focus(); document.execCommand('insertText',false,'abc'); o.push(t.value); $('#pnext').click(); o.push(!!$('.perr').textContent&&!localStorage.length); t.value=code; $('#pnext').click(); await until(()=>$('#pyes')); o.push(!localStorage.length);
setTimeout(()=>$('#pyes').click(),200); return J([...o,full]);'''); full=v and v.pop(); ok(v==['text','abc',True,True],f'העברת התקדמות {v}')
    v,_=run("const a=J(Object.entries(localStorage).sort()); await cont(); return J([a,units()]);"); ok(v==[full,mid],'אחרי ההדבקה הקרב ממשיך')
finally: srv.terminate(); shutil.rmtree(tmp,ignore_errors=True)
print(size,f'{bad} נכשלו' if bad else f'{n} בדיקות עברו (WebKitGTK)'); sys.exit(1 if bad else 0)
