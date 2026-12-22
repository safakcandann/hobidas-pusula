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
 click('.tourStart16 button')
 for i in range(4):click('.tour16 .primary16')
 assert not t.locator('.tourStart16').count()
 click('.options16 button')
 click('.redToggle16')
 assert t.locator('html.red16').count()
 click('.redToggle16')
 t.keyboard.press('Escape')
 go('PUSULA')
 t.evaluate("selectSpotById('kumburgaz')")
 t.wait_for_timeout(1100)
 click('.zoom16')
 t.wait_for_timeout(450)
 assert t.locator("#meraMap").bounding_box()["height"]>=825
 assert abs(t.locator("#meraMap").bounding_box()["y"])<4
 t.keyboard.press('Escape')
 if os.getenv('SHOTS'):t.screenshot(path='/tmp/view16.png')
 t.evaluate("""()=>{const d=document.querySelector(".water16");d.querySelector("select").value="murky";d.querySelector("input").value="4.5";d.querySelector("button").click()}""")
 assert t.evaluate("read('water16_kumburgaz',{}).depth")==4.5
 click('.plan16')
 t.locator('.hours16 button').first.wait_for()
 assert t.locator('.hours16 button').count()==24
 assert t.locator(".forecast16 article select").input_value()=="murky"
 assert t.locator('.hours16 button').nth(1).get_by_text('Risk').count()
 if os.getenv('SHOTS'):t.screenshot(path='/tmp/hours16.png')
 click('.hours16 button:nth-child(2)')
 assert not t.locator('.forecast16 article select').count()
 click('.hours16 button:nth-child(3)')
 click('.forecast16 article summary')
 t.locator('.forecast16 article input').fill('0')
 assert '1 km/h' in t.locator('.forecast16 article').inner_text()
 click('.forecast16 .primary16')
 t.locator('.place16').first.wait_for(timeout=15000)
 assert t.locator('.place16').count()>=2
 click('.place16:nth-child(2)')
 assert t.evaluate('document.querySelector(".forecast16").scrollWidth<=document.querySelector(".forecast16").clientWidth')
 t.keyboard.press('Escape')
 print('Tour, 24 hours, hazard, cross-current and map OK')
 go('GEAR')
 click('.calc16 summary')
 t.locator('.calc16 select').first.select_option('capacity')
 fields=t.locator('.grid16 input')
 for i,v in enumerate(['0.2','150','0.1']):fields.nth(i).fill(v)
 assert '600 m' in t.locator('.calc16 output').inner_text()
 t.evaluate("gear=[{name:'Rod',qty:1,category:'rod',type:'rod'}];renderGear()")
 click('.hp91-inv-card summary')
 t.locator('.cost14 input').fill('120')
 t.locator('.cost14 input').press('Tab')
 click('.care16 summary')
 t.locator('.care16 input').fill('2026-01-01')
 assert t.locator('.due16 summary').count()
 assert '120' in t.locator('.care16').inner_text()
 print('Gear, service and price log OK')
 go('HOME')
 t.evaluate("window.fix12({coords:{latitude:41.02,longitude:28.97,accuracy:10},timestamp:Date.now()});hpTodayRefresh()")
 t.wait_for_timeout(2300)
 if os.getenv('SHOTS'):t.screenshot(path='/tmp/home16.png')
 assert t.locator("#hpToday .hoursGo16").is_visible()
 if os.getenv("EN"):assert "Horse mackerel" in t.locator("#hpToday").inner_text()
 assert t.locator("#hpToday .section13 .hp-today-how").count()
 print(t.locator('#hpToday').inner_text()[:140])
 assert not errors,errors
 b.close()
