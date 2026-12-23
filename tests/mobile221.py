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
  if u.startswith('http://127.0.0.1:8756/public-social.js'):
   js=(root/'public-social.js').read_text()
   mock="""window.demo221=()=>{
    user={id:'a'};me={owner:'a',name:'Demo'};accountReady=true;people.set('a',me);people.set('b',{owner:'b',name:'Friend'});
    const img=document.createElement('canvas').toDataURL('image/jpeg');
    const items=Array.from({length:36},(_,i)=>({id:'m'+i,sender:'a',recipient:'b',body:'Text '+i,created_at:new Date(Date.now()-i*60000).toISOString(),seen:true}));
    db.from=name=>({select(){return this},eq(){return this},or(){return this},order(){return this},limit(){return {data:items}},maybeSingle(){return {data:{owner:'a',created_at:new Date().toISOString(),photo:img}}},then(resolve){resolve({data:[]})}});
    window.demoChat=()=>chat96('b');
    viewStory('story1',[{id:'story1'},{id:'story2'}])
   };"""
   r.fulfill(body=js.replace('function gate(){',mock+'function gate(){'),content_type='application/javascript')
  elif u.startswith('http://127.0.0.1:8756/'):r.fulfill(path=root/(u.split('8756/')[-1].split('?')[0] or 'index.html'))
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
 def snap(n):
  t.wait_for_timeout(350)
  assert t.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),n
 snap('first')
 click('.bell221')
 t.locator('#center221[open]').wait_for()
 snap('center')
 if os.getenv('EN'):assert 'Direct messages' in t.locator('#center221').inner_text()
 assert t.locator('#center221 #pref22quiet').count()==1
 click('button[data-mode=dark]')
 go('HOME')
 snap('oled')
 go('PUSULA')
 t.evaluate("selectSpotById('kumburgaz')")
 click('.zoom16');snap('full')
 click('.peek221')
 t.locator('dialog.spot221').wait_for()
 snap('sheet')
 t.keyboard.press('Escape')
 assert t.locator('.expanded16').count()==1
 click('.zoom16')
 go('GEAR');click('.starter17 button')
 t.locator('#sort221').select_option('brand')
 t.locator('.hp91-select').first.evaluate('n=>n.scrollIntoView({block:"start"})')
 snap('grid')
 assert t.locator('#sort221').input_value()=='brand'
 go('SETTINGS')
 t.evaluate("""()=>{
 write('v5_sessions',[{area:'test',start:Date.now()-7200000,end:Date.now()-1000,count:2,released:1}]);
 const d=document.createElement('dialog');d.className='sheet17';document.body.append(d);d.innerHTML='<div class="pub-profile">Test</div>';d.showModal();HP221.profile(d,'test');
 }""")
 assert '100%' in t.locator('.totals221').inner_text()
 click('[data-period="30"]')
 snap('profile')
 assert t.locator('.earned221').count()==2
 t.keyboard.press('Escape')
 t.evaluate('demo221()')
 t.locator('.pause96').wait_for()
 click('.pause96')
 assert t.locator('.pause96').inner_text()=='▶'
 t.locator('.stage96').press('ArrowRight')
 t.locator('.segments96 .done96').wait_for()
 t.evaluate('demoChat()')
 t.locator('.chatLog96 .bubble96').first.wait_for()
 assert t.locator('.chatLog96 .bubble96').count()==36
 t.locator('.chatLog96').evaluate('n=>n.scrollTop=0')
 click('.jumpChat15')
 t.wait_for_function('()=>{const n=document.querySelector(".chatLog96");return n.scrollHeight-n.clientHeight-n.scrollTop<3}')
 print('Simulated story pause, next story and latest message OK')
 assert not errors,errors
 print('Home, notification centre, theme, full map sheet, sorting and profile OK')
 b.close()
