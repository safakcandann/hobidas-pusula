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
 def go(key):
  t.evaluate("key=>hpOpen17(key)",key);t.wait_for_timeout(300)
 def click(sel):t.locator(sel).first.click()
 assert not t.locator('.hp55-nearest').is_visible()
 go('PUSULA')
 t.evaluate("selectSpotById('kumburgaz')")
 click('.fav15');click('.sheet15 .main15')
 assert t.evaluate("read('v5_favorites',[]).includes(spot().name)")
 t.keyboard.press('Escape')
 click('#mineOpen14')
 t.locator('#hpMineName').fill("Şafak'ın merası")
 click('#hpMinePick')
 click('#mine14 details:has(#zone15)>summary')
 t.locator('#zone15').select_option('AVRUPA')
 t.locator('#mine14 [name=depth]').fill('2.5')
 t.locator('#mine14 [name=bottom]').select_option('1')
 click('#mineSave14')
 t.wait_for_timeout(500)
 assert t.evaluate("spot().region==='AVRUPA' && read('notes11_'+spot().id,{}).depth==='2.5'")
 t.screenshot(path='/tmp/spot15.png')
 click('#placeV10 .fold11:has(.album15)>summary')
 click('#placeV10 .fold15:has(.album15)>summary')
 t.locator('#placeV10 .fold15:has(.album15) input').set_input_files('/tmp/spot15.png')
 t.locator('.album15 img').wait_for()
 assert t.evaluate("fieldNote15(spot().id).depth995===2.5&&fieldNote15(spot().id).bottom==='Kum'")
 print('Spot, notes, album and favourites OK')
 go('SETTINGS')
 click('#backup15 > summary')
 click('#backup15 .fold15 > summary')
 with t.expect_download() as event:click('#backup15 .fold15 button')
 t.on('dialog',lambda dialog:dialog.accept())
 archive=event.value.path()
 t.locator('#backup15 .fold15 input').set_input_files(archive)
 t.wait_for_function("()=>document.querySelector('#backup15 .fold15 p[role=status]').textContent.endsWith('· 0')")
 assert t.evaluate("""()=>{const k='hp4_notes11_'+spot().id;return hp68Backup.decode({format:'hobidas-local',version:1,snapshot:hp68Backup.snapshot(true)}).accepted.has(k)&&!Object.hasOwn(hp68Backup.snapshot(),k)}""")
 print('Backup and duplicate protection OK')
 go('GEAR')
 click('.hp69-gear-nav [data-pane=add]')
 click('.findGear15 summary')
 t.locator('.findGear15 details input[inputmode=numeric]').fill('4006381333931')
 click('.findGear15 details button')
 t.locator('.findGear15 input[type=search]').fill('Ceymar FD CXT-10')
 click('.findGear15 .hp91-results > button')
 assert t.evaluate("!!read('ean15_4006381333931','')&&!HP15.barcodeValid('4006381333932')")
 t.evaluate("gear=[{name:'Kit 1',category:'rod',type:'rod',qty:2}];renderGear()")
 click(".hp69-gear-nav [data-pane=inventory]")
 click('.hp91-inv-card summary');click('.hp91-inv-card .row15 button')
 assert t.evaluate("gear[0].qty===1")
 click('.hp69-gear-nav [data-pane=kits]')
 click('#hp62KitForm summary')
 click('#hp62KitForm input[name=item]')
 assert t.locator('.kitView15 figure').count()==1
 print('Barcode, stock and kit OK')
 t.evaluate("""state.journalEntries=[{id:'abc',spot:'Kumburgaz',count:3,species:'Levrek',dateTime:localNow(),lure:'Test jig',duration:2},{id:'abc2',spot:'Kumburgaz',count:0,species:'Sıfır',dateTime:localNow()}]""")
 go('JOURNAL')
 assert t.evaluate("HP15.monthly(state.journalEntries,localNow().slice(0,7)).wins===1")
 click('.cal15 button')
 assert t.locator('.entry15').count()==2
 t.screenshot(path='/tmp/diary15.png')
 print('Monthly report OK')
 go('HOME')
 click('.hub12 button')
 click('.panel12 .fold15 summary')
 click('.panel12 .check15 input')
 assert t.evaluate("read('pack15_'+spot().id,{}).items.length===1")
 t.keyboard.press('Escape')
 t.evaluate("hpKnot12('clinch')")
 click('.jump15 button[data-step="2"]')
 assert t.locator('.jump15 [aria-pressed=true]').inner_text()=='3'
 click('.knot13 button:last-child')
 assert not errors,errors
 print('Checklist and knot OK')
 t.keyboard.press("Escape")
 assert t.evaluate("""()=>{
  const s=SPOTS_DB.find(x=>x.id==="kumburgaz"),time=[localNow().slice(0,13)+":00"];
  const sample={at:Date.now(),w:{hourly:{time,wind_speed_10m:[8],wind_gusts_10m:[12],precipitation_probability:[5]}},m:{hourly:{time,wave_height:[0.2]}}};
  HP15.remember(s,sample);const root=document.createElement("div");HP15.offline(root,s);
  if(!root.textContent.includes("8 km/h"))return false;
  sample.at-=90000000;HP15.remember(s,sample);root.replaceChildren();HP15.offline(root,s);return !root.children.length
 }""")
 print("Offline expiry OK")
 go('HOME')
 click('.start98')
 t.locator("#hp5form [name=area]").fill("Kumburgaz")
 click('#hp5form button')
 t.locator('.hp62-live-head time').wait_for()
 click('[data-live-count=count]')
 assert t.evaluate("read('v5_live',{}).count===1")
 click('#undoCatch')
 assert t.evaluate("read('v5_live',{}).count===0")
 assert not errors,errors
 print('Live mode OK')
 b.close()
