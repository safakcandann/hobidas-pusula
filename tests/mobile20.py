"""Isolated backup regression. No external requests or production users."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
assets=Path(os.environ.get('TEST_ASSETS','.'))
fake="""window.user18={id:'owner-A',email:'test@example.invalid'};
window.level20='aal1';
window.fake18={
 rpc:async name=>{
  if(name!=='hp20_sessions')throw Error(name);
  return {data:[{this_session:true,platform:'iOS',started:'2026-12-20T06:00:00Z'},...(window.logoutScope?[]:[{this_session:false,platform:'Android',started:'2026-12-19T05:00:00Z'}])]}
 },
 auth:{mfa:{
  getAuthenticatorAssuranceLevel:async()=>({data:{currentLevel:level20}}),
  enroll:async()=>{user18.factors=[{id:'test-factor',factor_type:'totp',status:'unverified'}];return {data:{id:'test-factor',totp:{qr_code:'data:image/svg+xml,%3Csvg%2F%3E'}}}},
  unenroll:async()=>{user18.factors=[];return {}},
  challengeAndVerify:async p=>{
   if(p.factorId!=='test-factor'||p.code!=='012345')return {error:true};
   user18.factors[0].status='verified';window.level20='aal2';return {}
  }
 },getUser:async()=>({data:{user:user18}}),signOut:async o=>{window.logoutScope=o.scope;return {}},getSession:async()=>({data:{session:{user:user18}}}),onAuthStateChange(fn){window.switch18=fn}},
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
   if path.name=='v10.js':r.fulfill(body=path.read_text().replace('hpSecurity20(data,window.hpPushClient)','hpSecurity20(data,window.fake18)'),content_type='application/javascript')
   elif path.name=='account999.js':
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
 t.locator('#security20 summary').click()
 t.locator('#setup20').wait_for()
 assert 'Android' in t.locator('#sessions20').inner_text()
 click('setup20')
 t.locator('#sessions20 img').wait_for()
 t.locator('#otp20').fill('000000')
 click('verify20')
 assert t.evaluate("level20==='aal1'") and t.locator('#otp20').input_value()==''
 t.locator('#otp20').fill('012345')
 t.locator('#verify20').click()
 t.locator('#sessions20 strong').wait_for()
 assert 'iOS' in t.locator('#sessions20').inner_text() and t.locator('#sessions20 img').count()==0
 t.evaluate("window.level20='aal1'")
 t.locator('#security20 summary').click()
 t.locator('#security20 summary').click()
 t.locator('#otp20').wait_for()
 click('compare20')
 assert 'ikinci adımı' in t.locator('#sync18 [role=status]').inner_text()
 t.locator('#otp20').fill('012345')
 t.locator('#verify20').click()
 t.locator('#sessions20 strong').wait_for()
 t.locator('.removeFactor20').click()
 t.locator('#setup20').wait_for()
 click('setup20')
 t.locator('#sessions20 button').filter(has_text='Kurulumu iptal et').click()
 t.locator('#setup20').wait_for()
 assert t.evaluate('user18.factors.length===0')
 print('Session listing, enrollment, invalid code, re-verification, removal, cancellation and backup guard OK')
 click('others20')
 assert 'Android' not in t.locator('#sessions20').inner_text()
 assert t.evaluate("logoutScope==='others'&&user18.id==='owner-A'")
 t.evaluate("window.user18={id:'owner-B'};window.logoutScope=null")
 click('others20')
 assert t.evaluate('logoutScope===null')
 t.evaluate("window.user18={id:'owner-A'}")
 print('Other sessions scope and changed user guard OK')
 t.evaluate("write('v5_sessions',[{start:1,end:2}]);write('gear',[{name:'rod'}])")
 click('more18');click('auto18');click('put999')
 t.context.set_offline(True)
 t.evaluate("write('gear',[{name:'reel'}])")
 t.wait_for_timeout(1700)
 assert t.evaluate('!!localStorage.hp20_pending_upload') and 'rod' in row()['payload']['hp4_gear']
 t.context.set_offline(False)
 t.wait_for_function("()=>!localStorage.hp20_pending_upload&&JSON.parse(sessionStorage.row18).payload.hp4_gear.includes('reel')")
 print('Offline write and reconnect OK')
 click('off999')
 t.evaluate("write('v5_sessions',[{start:3,end:4}]);write('gear',[{name:'local'}])")
 click('merge999')
 assert t.evaluate("read('v5_sessions',[]).length===2&&read('gear',[])[0].name==='local'")
 assert row()['payload']['backup18']['extra']['hp4_v5_sessions']=='[{"start":1,"end":2},{"start":3,"end":4}]'
 assert 'reel' in row()['payload']['hp4_gear']
 previous=row()
 click('merge999')
 assert row()==previous
 t.evaluate("write('v5_sessions',[{start:1,end:9}])")
 click('merge999')
 assert 'farklı avlar' in t.locator('#sync18 [role=status]').inner_text()
 assert row()==previous and t.evaluate("read('v5_sessions',[])[0].end===9")
 with t.expect_download() as file:click('download999')
 import json
 data=json.loads(file.value.path().read_text())
 assert 'reel' in data['snapshot']['hp4_gear'] and 'backup18' not in data['snapshot']
 print('Trip union, isolation, repeat, collision and cloud export OK')
 assert not errors,errors
 b.close()
