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
 t.goto('http://127.0.0.1:8756/');t.wait_for_timeout(1700)
 for x in ['HOME','PUSULA','GEAR','COMMUNITY','FORECAST','JOURNAL','GUIDE','SETTINGS','FISH_AI']:
  t.evaluate('x=>document.querySelector(x).click()',('[data-go="SETTINGS"]' if x=='SETTINGS' else '[data-go="'+x+'"]' if x in ('FORECAST','JOURNAL','GUIDE') else '[data-hpnav="'+x+'"]'))
  t.wait_for_timeout(500)
  if x=='HOME':
   t.wait_for_function("document.querySelector('#hpToday [data-day]')!==null",timeout=6500)
   t.evaluate("""document.querySelector('#hpToday [data-day="1"]').click()""")
   t.wait_for_function("""document.querySelector('#hpToday [data-day="1"][aria-pressed="true"]')!==null""",timeout=4500)
  if x=='HOME' and os.environ.get('EN'):assert 'Identify' in t.locator('body').inner_text()
  if x=='GEAR':
   assert t.evaluate("HP91Bag.review('photo').length===HP91Bag.count-HP91Bag.photos")
   assert t.locator('#hpGearEditor').count()==1
   assert t.locator('.hp69-gear-nav button').count()==4
  if x=='COMMUNITY':assert t.locator('#hpPubCommunity').count()==1
  if x=='GUIDE':t.wait_for_function('''()=>document.querySelectorAll('a[href*="marinespecies.org"]').length===34''',timeout=8000)
  if x=='SETTINGS':
   t.evaluate('document.querySelector("[data-mode=dark]").click()')
   assert t.evaluate('document.documentElement.classList.contains("night999")')
  if x=='PUSULA':assert t.evaluate('[state.locationSource,state.userLat,state.userLon]')==['gps',41.02,28.97]
  if x=='PUSULA':
   assert t.evaluate('''()=>{const top=s=>document.querySelector(s).getBoundingClientRect().top;
    return top('.shore-heading')<top('#meraMap')&&top('#meraMap')<140&&top('#meraMap')<top('.switch10')&&top('.switch10')<top('#placeV10')}''')
   for key,selector in [('forecast','#insightV10'),('info','#placeV10'),('map','#meraMap')]:
    t.locator('.switch10 [data-key='+key+']').click(timeout=3000)
    t.wait_for_function('s=>Math.abs(document.querySelector(s).getBoundingClientRect().top)<170',arg=selector,timeout=3000)
   assert t.locator('#placeV10 .fold11').count()>=4
  if x=='PUSULA' and os.environ.get('TEST_GALLERY'):
   t.evaluate('selectSpotById("kuleli")')
   t.wait_for_timeout(350)
   t.evaluate('document.querySelector(".gallery10").parentElement.querySelector("button").click()')
   t.wait_for_timeout(400)
   print('Gallery',t.locator('.gallery10 figure').count())
   assert t.locator('.gallery10 figure').count()>0
   assert t.evaluate('document.querySelector("#shoreHeadingName").textContent.includes("Kuleli")')
  assert t.evaluate('document.body.scrollWidth')<=390
  print(x,t.evaluate('document.body.dataset.hp54page'),t.evaluate('document.body.scrollWidth'),t.locator('body').inner_text()[:115].replace('\n',' '))
 print(t.evaluate('document.querySelectorAll(".settingsV10").length'))
 t.wait_for_timeout(650)
 print(t.evaluate('document.querySelector("video[playsinline].test, .lens10 video")?.videoWidth'))
 t.evaluate('document.querySelector(".snap10").click()')
 assert t.evaluate('!document.querySelector(".decision10").hidden')
 t.keyboard.press('Escape')
 assert t.evaluate('document.querySelector(".hp61-ai").hidden')
 assert t.evaluate('document.querySelector(".lens10 video").srcObject===null')
 assert not errors,errors
 b.close()
