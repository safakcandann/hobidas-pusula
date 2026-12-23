from playwright.sync_api import sync_playwright
from pathlib import Path
import os
root=Path(__file__).resolve().parents[1]
assets=Path(os.environ.get('TEST_ASSETS','.'))

with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('TEST_CHROME'),args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
 t=b.new_page(viewport={'width':int(os.getenv('WIDTH','390')),'height':844},service_workers='block',geolocation={'latitude':41.02,'longitude':28.97},permissions=['geolocation','camera'])
 def route(r):
  u=r.request.url
  if u.startswith('http://127.0.0.1:8756/'):r.fulfill(path=root/(u.split('8756/')[-1].split('?')[0] or 'index.html'))
  elif 'leaflet.min.css' in u:r.fulfill(path=assets/'leaflet.css',content_type='text/css')
  elif 'leaflet.min.js' in u:r.fulfill(path=assets/'leaflet.js',content_type='application/javascript')
  elif 'supabase-js' in u:r.fulfill(path=assets/'supa.js',content_type='application/javascript')
  elif 'commons.wikimedia.org/w/api.php' in u and os.environ.get('TEST_GALLERY'):
   r.fulfill(path=os.environ['TEST_GALLERY'],content_type='application/json',headers={'Access-Control-Allow-Origin':'*'})
  elif 'open-meteo.com' in u:
   import datetime as dt
   now=dt.datetime.now(dt.timezone.utc)+dt.timedelta(hours=3)
   times=[(now+dt.timedelta(hours=i)).strftime('%Y-%m-%dT%H:00') for i in range(50)]
   hourly={'time':times,'wind_speed_10m':[8,45]+[10]*48,'wind_direction_10m':[180]*50,'wind_gusts_10m':[17]*50,'precipitation_probability':[5]*50,'wave_height':[0.4]*50,'ocean_current_velocity':[1]*50,'ocean_current_direction':[90]*50,'temperature_2m':[18]*50,'sea_surface_temperature':[14]*50,'surface_pressure':[1015]*50}
   r.fulfill(json={'hourly':hourly,'current':{'time':times[0]}},headers={'Access-Control-Allow-Origin':'*'})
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
 def go(key):
  t.evaluate("key=>hpOpen17(key)",key);t.wait_for_timeout(300)
 def click(sel):t.locator(sel).first.click()
 t.on('dialog',lambda d:d.accept())
 def shot(name):
  t.wait_for_timeout(350)
  if os.getenv('SHOTS'):t.screenshot(path='/tmp/'+name+'17.png')
  assert t.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),name
 click('.tourStart16 button:last-child')
 t.evaluate("window.fix12({coords:{latitude:41.02,longitude:28.97,accuracy:10},timestamp:Date.now()});hpTodayRefresh()")
 t.locator('.slot17').first.wait_for()
 click('#loc17')
 assert t.locator('#hp53gpsbtn').is_visible()
 click('#loc17')
 click('.slot17.best17')
 t.locator('.forecast16 article h3').wait_for()
 t.keyboard.press('Escape')
 click('.start17')
 t.locator('#hp5form [name=area]').wait_for()
 assert t.locator('#hp5form [name=area]').input_value()
 click('#hp5form button')
 click('[data-live-count=count]')
 click('#hp5finish')
 t.locator('.report17').wait_for()
 assert not t.locator('.sheet17 input').is_checked()
 assert t.evaluate("read('v5_sessions',[]).at(-1).count===1")
 shot('report')
 t.keyboard.press('Escape')
 print('Home, trip, private PNG OK')
 go('PUSULA')
 t.evaluate("selectSpotById('kumburgaz')")
 t.wait_for_timeout(800)
 click('.flowBtn17')
 t.locator('.flow17 i').first.wait_for()
 shot('flow')
 click('.grip11')
 t.locator('dialog.sheet17').wait_for()
 shot('spot')
 click('.sheet17 .access17 summary')
 t.locator('.sheet17 input[name=parking]').fill('test')
 click('.sheet17 .access17 button')
 assert t.evaluate("read('access17_kumburgaz',{}).parking==='test'")
 click('.sheet17 .chip17:nth-of-type(2)')
 t.locator('.place16').first.wait_for(timeout=16000)
 click('.timeline17 button')
 t.wait_for_timeout(2200)
 assert int(t.locator('.timeline17 input').input_value())>0
 click('.timeline17 button')
 t.keyboard.press('Escape')
 print('Map, sheet and direction OK')
 go('GEAR')
 shot('empty')
 click('.starter17 button')
 t.locator('.hp91-select').first.wait_for()
 t.locator('.hp91-select').first.evaluate('n=>n.scrollIntoView({block:"center"})')
 shot('grid')
 click('.galleryToggle17')
 assert not t.locator('#hpGearResults.tiles17').count()
 click('.hp91-select')
 t.locator('#hp56source input[type=file]').set_input_files(root/'logo-192.png')
 t.wait_for_function('()=>document.querySelector(".hp91-selected img")?.src.startsWith("blob:")')
 t.evaluate("gear=[{name:'LRF',category:'rod',type:'rod',qty:1},{name:'Reel 1000',category:'reel',type:'reel',qty:1}];renderGear()")
 click('.hp69-gear-nav [data-pane=inventory]')
 click('.builder17 summary')
 t.locator('.builder17 input').fill('LRF 17')
 shot('kit')
 click('.builder17 button.primary16')
 assert t.evaluate("read('v62_kits',[])[0].items.length===2")
 go('SETTINGS')
 assert t.locator('a[href="gizlilik.html"]').count()>=2
 assert not errors,errors
 print('Gallery, kit and privacy links OK')
 b.close()
