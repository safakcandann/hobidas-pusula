from playwright.sync_api import sync_playwright
from pathlib import Path
import os
root=Path(__file__).resolve().parents[1]
mobile=os.getenv('MOBILE03')
if mobile:root=root/'mobile'/mobile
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
    window.testStory=()=>{
     people.delete('b');people.set('00000000-0000-4000-8000-000000000001',{owner:'00000000-0000-4000-8000-000000000001',name:'Friend'});
     db.from=name=>({insert(v){window.payload=v;return {error:{message:'Mock'}}},select(){return this},order(){return this},limit(){return {data:[]}},eq(){return this}});
     addStory()
    };
    window.testPost=()=>compose('posts');
    window.testComments=()=>comments({id:'test'},'posts',()=>{});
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
 if mobile:
  t.add_init_script('''window.pics03=[];window.impacts03=0;
  window.hpDevice03={
   geo:navigator.geolocation,permissions:async()=>({location:'granted',camera:'prompt',photos:'limited'}),
   scan:async()=>window.code03,
   impact:()=>window.impacts03++,
   picture:async take=>{
    pics03.push(take);const blob=await (await fetch('logo-192.png')).blob();
    return new File([blob],'photo.png',{type:'image/png'})
   }
  };window.hpTouchMobile=hpDevice03.impact;''')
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
 click('.style222 .rail222 button')
 assert t.evaluate("read('style222',-1)===0")
 t.context.set_offline(True)
 t.locator('.offline222').wait_for()
 t.context.set_offline(False)
 t.locator('.offline222').wait_for(state='hidden')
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
 if mobile:
  t.evaluate("document.getElementById('scan03').closest('details').open=true;window.code03='4006381333932'")
  click('#scan03')
  assert not t.locator('[placeholder="EAN / UPC / GTIN"]').first.input_value()
  t.evaluate("window.code03='4006381333931';write('prefs22',{touch:true})")
  click('#scan03')
  assert t.locator('[placeholder="EAN / UPC / GTIN"]').first.input_value()=='4006381333931'
  assert t.evaluate("impacts03===1")
  t.evaluate('hpFishAI.open()')
  t.locator('.hp61-preview').wait_for()
  assert t.locator('.decision10 button').first.is_disabled()
  t.evaluate('hpFishAI.close()')
 assert t.locator('#sort221').input_value()=='brand'
 go('SETTINGS')
 if mobile:
  t.evaluate("document.getElementById('permissions03').closest('details').open=true")
  click('#permissions03')
  assert t.evaluate("document.getElementById('permissions03').parentElement.querySelector('[role=status]').textContent.includes('Galeri')")
 t.evaluate("""()=>{
 write('v5_sessions',[{area:'test',start:Date.now()-7200000,end:Date.now()-1000,count:2,released:1}]);
 const d=document.createElement('dialog');d.className='sheet17';document.body.append(d);d.innerHTML='<div class="pub-profile">Test</div>';d.showModal();HP221.profile(d,'test');
 }""")
 assert t.locator('.months222 i').count()==12
 t.evaluate("""()=>{
 const box=document.createElement('div'),at=Date.now()-7000000;
 const row={id:'1',spotId:'test',at,species:'istavrit',minutes:60,count:1,predicted222:at-1000,plan999:80};
 write('v94_av_results',[row,{...row,id:'2',count:0},{...row,id:'3',predicted222:at+1}]);
 HP222.annual(box,[]);if(!box.textContent.includes('1 / 2'))throw Error('forecast comparison');
 write('v94_av_results',[])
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
 print('Atlas',t.evaluate("""()=>{const a=SPOTS_DB.filter(p=>!p.personal&&!p.custom);return [a.length,a.filter(p=>![p.lat,p.lon].every(Number.isFinite)||p.lat<35||p.lat>43||p.lon<25||p.lon>46).length,a.length-new Set(a.map(p=>p.lat+','+p.lon)).size,a.filter(p=>!p.bottom||p._seed?.estimated||p.bottom.toLocaleLowerCase('tr').includes('bilinmiyor')).length]}"""))
 t.evaluate("""()=>{
 const n=document.createElement('div');HP222.feedback(n,{unknown:true});HP222.feedback(n,{name:'Fake'});n.querySelector('button').click();
 if(String(read('fishFeedback222',[]))!=='1,0,0,1')throw Error('feedback');
 let draft='';HP222.trip(n,v=>draft=v);n.querySelectorAll('input').forEach((e,i)=>e.value=[2,1,90][i]);n.querySelector('details button').click();if(!draft.includes('3 '))throw Error('draft');
 window.testStory()
 }""")
 assert not t.locator('.compose223 .pub-primary').is_visible()
 assert t.locator('.source223').bounding_box()['x']>=0
 assert t.locator('.shutter223').is_visible()
 if mobile:
  click('.shutter223')
  t.locator('.studio222 canvas').wait_for()
  click('.foot223 button')
  assert t.evaluate("JSON.stringify(pics03)==='[true,true,false]'")
  print('Camera, consent, gallery, GPS, permissions, haptic and barcode UI OK')
 else:t.locator('.pub-dialog input[type=file]').first.set_input_files(root/'logo-192.png')
 t.locator('.studio222 canvas').wait_for()
 def tool(name):t.locator('.studio222 button').filter(has_text=name).first.click()
 assert t.locator('.studio222 canvas').bounding_box()['width']>=300
 t.locator('.studio222 canvas').evaluate('''c=>{
 const fire=(type,id,x,y)=>{const r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent(type,{pointerId:id,clientX:r.left+x,clientY:r.top+y}))};
 const capture=c.setPointerCapture;c.setPointerCapture=()=>{};
 fire('pointerdown',5,120,180);fire('pointerdown',6,160,180);fire('pointermove',6,200,180);
 fire('pointerup',6,200,180);fire('pointerup',5,120,180);c.setPointerCapture=capture
 }''')
 assert t.locator('.studio222 input[max="400"]').input_value()=='200'
 click('.icons223 button:last-child')
 assert t.locator('.studio222 input[max="400"]').input_value()=='100'
 click('.stickers223')
 tool('@')
 click('.pick222 .pub-person')
 click('.stickers223')
 tool('Saat' if not os.getenv('EN') else 'Time')
 click('.icons223 button')
 t.locator('.studio222 input').first.fill('LRF')
 tool('Uygula' if not os.getenv('EN') else 'Apply')
 snap('editor')
 assert t.locator('.studio222').evaluate('n=>n.scrollWidth<=n.clientWidth+2')
 t.locator('.studio222 canvas').evaluate('n=>n.scrollIntoView({block:"center"})')
 rect=t.locator('.studio222 canvas').bounding_box()
 x,y=rect['x']+rect['width']/2,rect['y']+rect['height']*336/1280
 t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+10,y+60,steps=5);t.mouse.up()
 click('.next223')
 click('.share223 button')
 click('.next223')
 click('.pub-dialog .pub-primary')
 t.wait_for_function("()=>window.payload?.photo?.startsWith('data:image/jpeg')")
 assert t.evaluate('payload.friends_only&&payload.photo.length<=350000')
 t.evaluate('testPost()')
 click('.tags222 button')
 click('.pick222 .pub-person')
 assert t.locator('textarea[name=body]').input_value().startswith('@Friend')
 t.evaluate("""()=>{const f=document.querySelector('textarea[name=body]').form;
 const v=f.encode222(f.elements.body.value);const n=document.createElement('div');
 HP222.links(n,v+'<img>',()=>{});if(n.querySelector('img')||n.querySelector('button')?.textContent!=='@Friend')throw Error('tag link');
 testComments()}""")
 t.locator('.pub-comment-form input').press_sequentially('@')
 click('.pick222 .pub-person')
 assert t.locator('.pub-comment-form input').input_value().startswith('@Friend')
 click('.pub-comment-form .pub-primary')
 t.wait_for_function("()=>window.payload?.body?.startsWith('@[Friend](')")
 print('Story, post, comment, shared report and feedback OK')
 assert not errors,errors
 print('Home, notification centre, theme, full map sheet, sorting and profile OK')
 b.close()
