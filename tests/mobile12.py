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
 t.evaluate('''()=>{
  const fix=(accuracy,age=0)=>window.fix12({coords:{latitude:41.02,longitude:28.97,accuracy},timestamp:Date.now()-age});
  fix(8,100000);if(state.gpsAccuracy12)throw Error('stale');
  fix(350);if(window.stop12||state.gpsAccuracy12!==350)throw Error('coarse');
  fix(15);if(!window.stop12||state.gpsAccuracy12!==15)throw Error('precise');
 }''')
 print('Standalone GPS OK')
 assert t.evaluate('''()=>SPOTS_DB.every(s=>{
  const root=document.createElement('div');hpArea12(root,s);
  return root.querySelectorAll('.area12').length===3 && root.querySelectorAll('.cop12').length===1
 })''')
 print('810 spot cards OK')
 hub=t.locator('.hub12 button')
 assert hub.count()==3
 t.screenshot(path='/tmp/hp12home.png')
 t.locator('.coast95 .act13').click()
 assert t.locator('html.dim13').count()==1
 t.screenshot(path='/tmp/night13.png')
 t.locator('.coast95 .act13').click()
 assert t.locator('.vector13 button').count()==4
 assert t.evaluate('''()=>{
  const b=document.createElement('div');b.innerHTML='<h2>Kumburgaz</h2><small class="hp-today-k"></small><div class="hp-today-actions"></div>';
  HPCoast.recommend(b,[{s:spot(),p:{id:'istavrit'},w:{start:'2026-12-20T09:00',end:'2026-12-20T11:00',value:72,first:{wind:3,rain:0,wave:.2,gust:6}}}],0);
  return b.querySelector('.section13 summary').textContent.includes('09:00')
 }''')
 hub.nth(0).click()
 assert t.locator('dialog.panel12').is_visible()
 t.keyboard.press('Escape')
 t.evaluate("""write('v94_av_results',[{id:'demo',spotId:spot().id,species:'istavrit',minutes:25,count:3,at:Date.now()-3600000}])""")
 hub.nth(1).click()
 assert t.locator('dialog.panel12 .row12').count()==1
 t.screenshot(path='/tmp/hp12map.png')
 t.keyboard.press('Escape')
 for idx in range(6):
  hub.nth(2).click()
  t.locator('dialog.panel12 .row12').nth(idx).click()
  assert t.locator('.tie12 svg').count()==1
  if idx==1:
   t.locator('.knot13 button').click()
   assert t.locator('.knot13 button').inner_text()=='0.5×'
   t.locator('.knot13+details summary').click()
   t.locator('.knot13+details input').press('ArrowRight')
   assert t.locator('.knot13+details canvas').is_visible()
  if os.environ.get('EN'): assert t.locator('.hp55-step').inner_text()
  for _ in range(3):t.locator('.hp55-dialog [data-act=next]').click()
  t.locator('.hp55-dialog [data-act=close]').click()
 print('Knot screens OK')
 t.evaluate("hpOpen17('PUSULA');selectSpotById('kumburgaz')")
 for site,water in [('kumburgaz','MFWAM'),('tr99_8','GloFAS'),('hp6_sapanca','inland waters' if os.environ.get('EN') else 'iç su')]:
  t.evaluate('id=>selectSpotById(id)',site)
  t.wait_for_function('id=>document.querySelector("#placeV10").dataset.spot===id',arg=site)
  t.locator('.cop12 summary').click()
  t.wait_for_function('word=>document.querySelector(".cop12").textContent.includes(word)',arg=water)
  assert t.locator('.cop12 .cpBars12').last.locator('button').count()==7
  t.locator('.cop12 .cpBars12').last.locator('button').first.click()
  assert t.locator('.cop12 select').last.evaluate('s=>s.selectedIndex')==0
  assert t.evaluate('document.body.scrollWidth')<=390
  t.locator('.cop12 summary').click()
 print('Copernicus panel OK')
 t.evaluate("selectSpotById('kumburgaz')")
 t.wait_for_function('()=>document.querySelector("#placeV10").dataset.spot==="kumburgaz"')
 t.locator('#placeV10 .section13 summary').click()
 t.locator('.grid13 input').first.fill('90')
 t.locator('.grid13 input').nth(1).fill('2.7')
 t.locator('#placeV10 .section13 .act13').first.click()
 assert t.evaluate("read('profile13_kumburgaz',{})[10]")==2.7
 t.locator('#placeV10 .section13 summary').click()
 t.locator('.area12 summary').nth(1).click()
 if not os.environ.get('EN'): t.wait_for_function("()=>document.querySelectorAll('.area12')[1].textContent.includes('Bu ayın türleri') || document.querySelectorAll('.area12')[1].textContent.includes('Henüz ölçüm yok')")
 t.locator('.area12 summary').last.click()
 t.locator('.area12 textarea').fill('Temiz')
 t.locator('.area12 .go12').click()
 assert t.evaluate("read('review12_kumburgaz',{}).text")== 'Temiz'
 assert t.evaluate('document.body.scrollWidth')<=390
 print('Reviews OK')
 t.evaluate("hpOpen17('GEAR')")
 t.locator('.hp69-gear-nav [data-pane=add]').click()
 t.locator('.hp91-categories button').nth(1).click()
 t.locator('#hpGearQuery').fill('Ceymar FD CXT-10')
 t.locator('.hp91-select').first.click()
 t.locator('.own12 input').set_input_files('/tmp/hp12home.png')
 t.wait_for_function('()=>document.querySelector(".hp91-selected img")?.src.startsWith("blob:")')
 assert not errors,errors
 print('Device-only photo OK')
 b.close()
