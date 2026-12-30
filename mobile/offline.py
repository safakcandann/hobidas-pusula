"""Run after npm run sync. No production requests. Chromium test, not a device build."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('TEST_CHROME'))
 for directory in ['ios/App/App/public','android/app/src/main/assets/public']:
  root=base/directory
  page=browser.new_page(viewport={'width':390,'height':844},service_workers='block')
  errors=[]
  def intercept(route):
   url=route.request.url
   if url.startswith('https://localhost/'):
    dest=root/(url.split('localhost/')[1].split('?')[0] or 'index.html')
    if dest.name=='bridge.js':
     adapter=(base/'beta.mjs').read_text().replace('export ','')
     mock="""let pending=[];
     const local={getPending:async()=>({notifications:pending}),checkPermissions:async()=>({display:'granted'}),
       schedule:async p=>{for(const n of p.notifications)pending=pending.filter(old=>old.id!==n.id).concat(n)},
       cancel:async p=>pending=pending.filter(n=>!p.notifications.some(c=>c.id===n.id))};
     const network={getStatus:async()=>({connected:false}),addListener:async(k,f)=>window.reconnect=f};
     window.hpBeta04=beta({local,network,configured:false});
     """
     return route.fulfill(body=dest.read_text()+'\n;(()=>{'+adapter+mock+'})();',content_type='application/javascript')
    if dest.is_file() and dest.resolve().is_relative_to(root.resolve()):
     return route.fulfill(path=dest)
   route.abort()
  page.route('**/*',intercept)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.add_init_script("Object.defineProperty(navigator,'onLine',{value:false})")
  page.goto('https://localhost/')
  page.wait_for_timeout(1200)
  page.evaluate("document.getElementById('hp53skip')?.click()")
  assert page.evaluate("hpRelease.version==='1.0.0' && !!window.supabase && !!window.L && SPOTS_DB.length>=810")
  page.evaluate("hpOpen17('PUSULA')")
  page.locator('.offlineAtlasRC[aria-pressed=true]').wait_for(state='attached',timeout=9000)
  page.locator('.leaflet-regionalRC-pane path').first.wait_for(state='attached',timeout=9000)
  page.evaluate("hpOpen17('GEAR')")
  page.locator('.offline222').wait_for(timeout=4500)
  page.evaluate("""()=>{
    SPOTS_DB.filter(s=>!s.personal&&!s.custom).slice(0,2).forEach((s,i)=>{
      localStorage.setItem('hp4_offline15_'+s.id,JSON.stringify({at:Date.now()-i*90000000,
        lat:s.lat,lon:s.lon,fresh:!!s.fresh,rows:[['2026-12-28T10:00',8,1,false]]}))
    });
    hpOpen17('SETTINGS')
  }""")
  page.wait_for_function("!!document.getElementById('transfer23')",timeout=5000)
  page.locator("#center221 .beta04").wait_for(state="attached",timeout=5000)
  page.evaluate("document.getElementById('center221').open=true")
  assert page.locator('.beta04 .fold15').count()==1
  panel=page.locator('.beta04')
  panel.locator('input').fill('2099-01-02T12:00')
  panel.locator('button').first.click(timeout=4000)
  panel.locator('select').first.select_option('1')
  panel.locator('input').fill('2099-01-02T13:00')
  panel.locator('button').first.click(timeout=4000)
  assert panel.locator('#hpPushStatus').inner_text().endswith('2')
  panel.locator('button').nth(1).click(timeout=4000)
  assert panel.locator('button').nth(1).is_hidden()
  panel.locator('select').first.select_option('0')
  assert panel.locator('button').nth(1).is_visible()
  assert panel.locator('#hpPushStatus').inner_text().endswith('1')
  page.evaluate("reconnect({connected:true})")
  assert page.locator('#connection05').inner_text() in ['Ağa bağlı','Connected']
  assert not errors,errors
  print(directory,'offline start, catalogue and settings OK')
  page.close()
 browser.close()
