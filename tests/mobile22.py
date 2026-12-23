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
 click('#hub22')
 shot('tools')
 click('.field22 .grid22 button:nth-child(2)')
 t.locator('#ref22').fill('10')
 t.locator('#photo22').set_input_files(root/'logo-192.png')
 c=t.locator('dialog canvas.chart22')
 c.wait_for()
 for x in [20,80,20,140]:c.click(position={'x':x,'y':60})
 assert '20.0 cm' in t.locator('dialog.field22 [role=status]').inner_text()
 shot('measure')
 t.keyboard.press('Escape')
 click('#hub22');click('.grid22 button:nth-child(3)')
 t.locator('dialog canvas.chart22').wait_for()
 shot('sketch')
 t.keyboard.press('Escape')
 click('#hub22')
 click('dialog.field22 details summary')
 t.locator('#alarm22').select_option('30')
 assert t.evaluate("HP22.alarm().includes('TRIGGER:-PT30M')")
 click('#pref22quiet');click('#pref22maintenance');click('#pref22weather')
 t.evaluate("""()=>{
 gear=[{name:'LRF',category:'rod'}];
 write('log16_'+JSON.stringify(['LRF','rod',null,null,null]),{due:'2025-01-01'});
 const s=SPOTS_DB.find(x=>!x.personal&&!x.custom);
 write('v5_favorites',[s.name]);
 const dt=n=>new Date(Date.now()+3600000*(n+3)).toISOString().slice(0,13)+':00';
 write('offline15_'+s.id,{lat:s.lat,lon:s.lon,at:Date.now(),rows:[[dt(0),10,.2],[dt(1),20,.7]]});
 HP22.refresh()
 }""")
 assert 'LRF' in t.locator('#alerts22').text_content() and 'km/h' in t.locator('#alerts22').text_content()
 t.keyboard.press('Escape')
 click('.start17');click('#hp5form button')
 t.context.set_offline(True)
 click('#track22')
 def fix(lon,acc,dt):
  t.evaluate("([longitude,accuracy,dt])=>window.fix12({coords:{latitude:41,longitude,accuracy},timestamp:Date.now()+dt})",[lon,acc,dt])
 fix(29,98,-10000);fix(29,8,-9000);fix(29.001,8,0)
 assert t.evaluate("JSON.parse(localStorage['hp22route_'+read('v5_live',{}).start]).length===2")
 click('[data-live-count=count]')
 shot('live')
 click('#hp5finish')
 t.locator('.report17').wait_for()
 assert not t.locator('#gpsStop22').count()
 assert t.evaluate("window.stop12&&read('v5_sessions',[]).at(-1).count===1&&!JSON.stringify(hp68Backup.snapshot(true)).includes('hp22route_')")
 assert not errors,errors
 print('Measurement, sketch, alerts, offline GPS, rejected fix, private route and trip report OK')
 b.close()
