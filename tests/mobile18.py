"""Isolated backup regression. No external requests or production users."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
if os.environ.get('MOBILE02'):root=root/'mobile'/os.environ['MOBILE02']
assets=Path(os.environ.get('TEST_ASSETS','.'))
fake="""window.user18={id:'owner-A',email:'test@example.invalid'};
window.fake18={
 auth:{getSession:async()=>({data:{session:{user:user18}}}),onAuthStateChange(fn){window.switch18=fn}},
 from(table){
  if(table!=='hp_sync999')throw Error(table);
  const conditions={};
  return {
   select(){return this},eq(k,v){conditions[k]=v;return this},
   async maybeSingle(){if(conditions.owner!==user18.id)throw Error('owner');return {data:JSON.parse(sessionStorage.row18||'null')}},
   update(data){this.next=data;return this},insert(data){this.next=data;this.inserted=true;return this},
   async single(){
    const old=JSON.parse(sessionStorage.row18||'null');
    if(this.inserted?old||this.next.owner!==user18.id:!old||old.rev!==conditions.rev||user18.id!==conditions.owner)throw Error('revision');
    sessionStorage.row18=JSON.stringify({...old,...this.next});return {data:this.next}
   }
  }
 }
};"""
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('TEST_CHROME'))
 t=b.new_page(viewport={'width':360,'height':780},service_workers='block')
 def route(r):
  u=r.request.url
  if u.startswith('http://127.0.0.1:8756/'):
   path=root/(u.split('8756/')[-1].split('?')[0] or 'index.html')
   if path.name=='account999.js':
    r.fulfill(body=fake+path.read_text().replace('window.hpPushClient','window.fake18'),content_type='application/javascript')
   else:r.fulfill(path=path)
  elif 'leaflet.min.css' in u:r.fulfill(path=assets/'leaflet.css',content_type='text/css')
  elif 'leaflet.min.js' in u:r.fulfill(path=assets/'leaflet.js',content_type='application/javascript')
  elif 'supabase-js' in u:r.fulfill(path=assets/'supa.js',content_type='application/javascript')
  else:r.abort()
 t.route('**/*',route)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('dialog',lambda dialog:dialog.accept())
 t.set_default_timeout(9000)
 t.goto('http://127.0.0.1:8756/')
 def settings():
  t.wait_for_timeout(1200)
  t.evaluate("document.getElementById('hp53skip')?.click();hpOpen17('SETTINGS')")
  t.locator('#backup15 > summary').click()
  t.locator('#sync18 summary').click()
 def click(id):
  t.locator('#'+id).click()
  t.wait_for_function("id=>!document.getElementById(id)?.disabled",arg=id)
 def row():return t.evaluate('JSON.parse(sessionStorage.row18)')
 settings()
 t.evaluate("""async()=>{
  write('gear',[{name:'LRF'}]);write('v5_favorites',['Kumburgaz']);
  write('my_spots',[{id:'mine_12345678',name:'Koy',lat:41,lon:29,fresh:false}]);
  write('notes11_mine_12345678',{note:'private'});write('secret','never');
  await HP15.savePhoto('kumburgaz',await (await fetch('logo-192.png')).blob())
 }""")
 assert t.locator('#transfer23').is_visible()
 click('compare20')
 assert t.evaluate("sessionStorage.getItem('row18')") is None
 click('put999')
 assert 'extra' not in row()['payload']['backup18'] and 'images' not in row()['payload']['backup18']
 click('more18');click('photos18');click('auto18');click('put999')
 m=row()['payload']['backup18']
 assert len(m['images'])==1 and 'hp4_my_spots' in m['extra'] and 'hp4_secret' not in m['extra']
 click('compare20')
 assert '1 / 1' in t.locator('#sync18 [role=status]').last.inner_text()
 t.evaluate("write('v5_favorites',['A','B'])")
 t.wait_for_function("()=>JSON.parse(sessionStorage.row18).payload.backup18.extra.hp4_v5_favorites==='[\"A\",\"B\"]'")
 t.evaluate("sessionStorage.row18=JSON.stringify({...JSON.parse(sessionStorage.row18),rev:'changed'});write('gear',[])")
 t.wait_for_function("()=>!localStorage.hp10_sync_owner")
 assert 'LRF' in row()['payload']['hp4_gear']
 assert "Bulut sürümü değişti" in t.locator("#sync18 [role=status]").inner_text()
 print('Consent, allowlist, auto and revision conflict OK')
 t.evaluate("window.user18={id:'owner-B'};switch18('SIGNED_IN',{user:user18})")
 click('put999')
 assert row()['owner']=='owner-A'
 assert 'başka' in t.locator('#sync18 [role=status]').inner_text()
 t.evaluate("""async()=>{window.user18={id:'owner-A'};switch18('SIGNED_IN',{user:user18});
  await HP15.images('readwrite',s=>s.clear());write('v5_favorites',[]);write('my_spots',[])
 }""")
 with t.expect_navigation():
  t.locator('#get999').click()
 settings()
 assert t.evaluate("read('gear',[])[0].name==='LRF'&&read('my_spots',[])[0].name==='Koy'&&read('v5_favorites',[]).length===2")
 assert t.evaluate("async()=> (await HP15.photos()).length===1")
 print('Account switch and extended restore with private spot and photo OK')
 t.evaluate("write('gear',[{name:'existing'}]);write('my_spots',[]);write('v5_favorites',['keep'])")
 before=row()
 click('more18')
 with t.expect_navigation():t.locator('#fill999').click()
 settings()
 assert t.evaluate("read('gear',[])[0].name==='existing'&&read('my_spots',[])[0].name==='Koy'&&read('v5_favorites',[]).join()==='keep'")
 assert row()==before and t.evaluate("!localStorage.hp10_sync_owner&&!localStorage['hp999_sync_owner-A']")
 print('Only empty categories restored, local entries and cloud untouched')
 t.evaluate("write('v5_favorites',['A','B']);localStorage['hp999_sync_owner-A']=JSON.parse(sessionStorage.row18).rev")
 t.evaluate("""()=>{const r=JSON.parse(sessionStorage.row18);delete r.payload.backup18;r.payload.hp4_gear='[{"name":"old"}]';sessionStorage.row18=JSON.stringify(r)}""")
 with t.expect_navigation():t.locator('#get999').click()
 settings()
 assert t.evaluate("read('gear',[])[0].name==='old'&&read('v5_favorites',[]).length===2")
 t.evaluate("write('gear',[])")
 click('put999')
 assert 'old' in row()['payload']['hp4_gear']
 t.evaluate("write('gear',[{name:'old'}])")
 t.evaluate("""()=>{const r=JSON.parse(sessionStorage.row18);delete r.payload.hp4_gear;sessionStorage.row18=JSON.stringify(r)}""")
 click('get999')
 assert t.evaluate("read('gear',[])[0].name==='old'")
 assert 'eksik' in t.locator('#sync18 [role=status]').inner_text()
 assert not errors,errors
 print('Legacy restore and incomplete backup protection OK')
 b.close()
