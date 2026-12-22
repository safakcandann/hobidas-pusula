from playwright.sync_api import sync_playwright
from pathlib import Path
import os
root=Path(__file__).resolve().parents[1]
assets=Path(os.environ.get('TEST_ASSETS','.'))

with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('TEST_CHROME'),args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
 t=b.new_page(viewport={'width':390,'height':844},service_workers='block',geolocation={'latitude':41.02,'longitude':28.97},permissions=['geolocation','camera'])
 def route(r):
  u=r.request.url
  if u.startswith('http://127.0.0.1:8756/'):r.fulfill(path=root/(u.split('8756/')[-1].split('?')[0] or 'index.html'))
  elif 'leaflet.min.css' in u:r.fulfill(path=assets/'leaflet.css',content_type='text/css')
  elif 'leaflet.min.js' in u:r.fulfill(path=assets/'leaflet.js',content_type='application/javascript')
  elif 'supabase-js' in u:r.fulfill(path=assets/'supa.js',content_type='application/javascript')
  elif 'commons.wikimedia.org/w/api.php' in u and os.environ.get('TEST_GALLERY'):
   r.fulfill(path=os.environ['TEST_GALLERY'],content_type='application/json',headers={'Access-Control-Allow-Origin':'*'})
  else:r.abort()
 t.route('**/*',route)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 if os.environ.get("EN"):t.add_init_script("localStorage.setItem('hp10_locale','en')")
 t.on('pageerror',lambda e:print('ERROR',str(e)[:150],str(e.stack)[:240]))
 t.add_init_script('''Object.defineProperty(navigator,'standalone',{value:true});
 navigator.geolocation.watchPosition=(cb)=>{window.fix12=cb;return 1};
 navigator.geolocation.clearWatch=()=>window.stop12=true;''')
 t.goto('http://127.0.0.1:8756/');t.wait_for_timeout(1700)
 t.set_default_timeout(6000)
 t.evaluate('document.getElementById("hp53skip").click()')
 t.evaluate("hpOpen17('PUSULA');selectSpotById('kumburgaz')")
 t.wait_for_timeout(450)
 def click(s):t.locator(s).click()
 def rows():return t.evaluate("read('my_spots',[])")
 assert t.evaluate('document.body.scrollWidth')<=390
 click('#mineOpen14')
 assert t.locator('#mineMap14').is_visible()

 assert t.evaluate('mine14.scrollWidth<=mine14.clientWidth')
 t.locator('#hpMineName').fill("Şafak'ın kayalıkları")
 t.locator('#mineMap14').click(position={'x':180,'y':82})
 click('#mineSave14')
 a=rows()[0]
 assert not a['fresh'] and t.evaluate('state.selectedSpot.id')==a['id']
 t.evaluate("write('shore_'+state.selectedSpot.id,{bottom:'Kum'})")
 click('#mineOpen14')
 click('#hpMineList article button:nth-child(2)')
 t.locator('#hpMineName').fill('Yeni nokta')
 click('#mine14 details:has(#mineLat14) summary')
 t.locator('#mineLat14').fill('92')
 click('#mineSave14')
 assert rows()==[a]
 t.locator('#mineLat14').fill('41,026')
 t.locator('#mineLon14').fill('28.442')
 t.locator('#hpMineKind').select_option('fresh')
 click('#mineSave14')
 assert rows()==[{**a,'name':'Yeni nokta','lat':41.026,'lon':28.442,'fresh':True}]
 assert t.evaluate("read('shore_'+state.selectedSpot.id,{}).bottom")=='Kum'
 click('#mineOpen14')
 click('#mineNew14')
 click('#hpMinePick')
 click('#mineSave14')
 assert len(rows())==1 and t.locator('#hpMineStatus').inner_text()
 t.evaluate('navigator.geolocation.getCurrentPosition=cb=>window.callback14=cb')
 click('#hpMineGPS')
 click('#hpMineCancel')
 t.evaluate('callback14({timestamp:Date.now(),coords:{latitude:41,longitude:29,accuracy:7}})')
 assert not t.locator('#hpMineForm').is_visible()
 click('#mineNew14')
 click('#hpMineGPS')
 t.evaluate('callback14({timestamp:Date.now(),coords:{latitude:41,longitude:29,accuracy:70}})')
 assert '70 m' in t.locator('#hpMineStatus').inner_text()
 t.locator('#hpMineName').fill('İkinci')
 click('#mineSave14')
 assert len(rows())==2
 click('#mineOpen14')
 t.locator('#mineSearch14').fill('ikinci')
 assert t.locator('#hpMineList article').count()==1
 t.on('dialog',lambda dialog:dialog.accept())
 click('#hpMineList article button:last-child')
 assert len(rows())==1 and rows()[0]['id']==a['id']
 t.keyboard.press('Escape')
 t.reload()
 t.wait_for_function("()=>SPOTS_DB.some(s=>s.personal&&s.name==='Yeni nokta'&&s.fresh)")
 assert t.evaluate("SPOTS_DB.filter(s=>s.personal).length")==1
 assert not errors,errors
 print('Personal spots OK')
 b.close()
