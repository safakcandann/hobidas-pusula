"""Local browser + real Supabase JS library, all network responses simulated."""
import os,time,json,base64
from pathlib import Path
from urllib.parse import urlparse,parse_qs
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
assets=Path(os.environ['TEST_ASSETS'])
home='http://127.0.0.1:8756/'
auth='https://unit.supabase.co/auth/v1/'
issued=int(time.time())
def token(uid):
 def encode(x):return base64.urlsafe_b64encode(json.dumps(x).encode()).decode().rstrip('=')
 return encode({'alg':'none'})+'.'+encode({'sub':uid,'exp':issued+3600,'iat':issued})+'.dGVzdA'
def user(uid):
 return {'id':uid,'email':'test@example.invalid','identities':[{'provider':n} for n in linked],'app_metadata':{'providers':linked},'user_metadata':{}}
def session(uid):
 return {'access_token':token(uid),'refresh_token':'local-test-only','expires_in':3600,'expires_at':int(time.time())+3600,'token_type':'bearer','user':user(uid)}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['TEST_CHROME'])
 t=b.new_page(viewport={'width':375,'height':812},service_workers='block')
 t.set_default_timeout(7500)
 errors=[];calls=[];linked=['google'];expected='A';enabled=True
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('dialog',lambda d:d.accept())
 def route(r):
  u=r.request.url;path=urlparse(u).path
  if u.startswith(home):
   f=root/(path.lstrip('/') or 'index.html')
   if f.name=='cloud-config.js':
    r.fulfill(body="window.HP_CLOUD={url:'https://unit.supabase.co',key:'local-test'}",content_type='application/javascript')
   elif f.suffix=='.html':
    import re
    r.fulfill(body=re.sub(r'[a-z0-9]+\.supabase\.co','unit.supabase.co',f.read_text()),content_type='text/html')
   else:r.fulfill(path=f)
  elif 'supabase-js' in u:r.fulfill(path=assets/'supa.js',content_type='application/javascript')
  elif 'leaflet.min.css' in u:r.fulfill(path=assets/'leaflet.css',content_type='text/css')
  elif 'leaflet.min.js' in u:r.fulfill(path=assets/'leaflet.js',content_type='application/javascript')
  elif u.startswith('https://unit.supabase.co/rest/v1/'):
   headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS,HEAD'}
   if r.request.method=='OPTIONS':r.fulfill(status=204,headers=headers);return
   v=[{'owner':'A','name':'Test','bag':[]}] if path.endswith('/hp_public_profiles') else []
   r.fulfill(json=v,headers=headers)
  elif u.startswith(auth):
   headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'GET,POST,OPTIONS'}
   if r.request.method=='OPTIONS':r.fulfill(status=204,headers=headers);return
   if path.endswith('/authorize') and r.request.is_navigation_request():
    calls.append(('navigate',parse_qs(urlparse(u).query)));r.fulfill(body='provider',content_type='text/html');return
   if path.endswith('/settings'):v={'external':{'google':enabled,'apple':enabled}}
   elif path.endswith('/identities/authorize'):
    calls.append(('link',parse_qs(urlparse(u).query)));v={'url':'https://appleid.apple.com/auth/authorize'}
   elif path.endswith('/user'):v=user('B' if r.request.headers.get('authorization')=='Bearer '+token('B') else 'A')
   elif path.endswith('/token'):
    calls.append(('exchange',r.request.post_data_json))
    v=session(expected)
   else:r.abort();return
   r.fulfill(json=v,headers=headers)
  elif u.startswith('https://appleid.apple.com/'):r.fulfill(body='apple',content_type='text/html')
  else:r.abort()
 t.route('**/*',route)
 def login():
  t.goto(home);t.wait_for_timeout(1000);t.evaluate("document.getElementById('hp53skip')?.click();document.getElementById('hpPubLaunch').click()")
  t.locator('.pub-dialog form input[name=email]').wait_for()
 enabled=False;login();t.wait_for_timeout(400)
 assert not t.locator('.google19').count()
 enabled=True;login()
 t.locator('.google19').click()
 t.wait_for_url(auth+'authorize*')
 assert calls[-1][1]['provider']==['google'] and calls[-1][1]['redirect_to']==[home+'auth19.html']
 assert 'code_challenge' in calls[-1][1]
 t.goto(home+'auth19.html?code=test-code')
 t.wait_for_function("()=>document.querySelector('#result19')?.textContent.includes('Oturum açıldı')")
 assert calls[-1][1]['code_verifier']
 assert t.evaluate("JSON.parse(localStorage.getItem('sb-unit-auth-token')).user.id==='A'&&!sessionStorage.hp19_pending&&!location.search")
 print('Disabled fallback, email form, Google PKCE and session OK')
 def link():
  t.goto(home);t.wait_for_timeout(1000)
  t.evaluate("document.getElementById('hp53skip')?.click();document.getElementById('hpPubLaunch').click()")
  t.locator('.pub-dialog .apple19').click()
  t.wait_for_url('https://appleid.apple.com/auth/authorize')
  assert calls[-1][0]=='link' and calls[-1][1]['provider']==['apple']
 link()
 t.goto(home+'auth19.html?error=cancelled')
 t.wait_for_function("()=>document.querySelector('#result19').textContent.includes('doğrulanamadı')")
 assert t.evaluate("JSON.parse(localStorage.getItem('sb-unit-auth-token')).user.id==='A'&&!sessionStorage.hp19_verifier")
 print('Cancelled linking retains the original account')
 link();linked.append('apple');expected='B'
 t.goto(home+'auth19.html?code=wrong-user')
 t.wait_for_function("()=>document.querySelector('#result19').textContent.includes('doğrulanamadı')")
 assert t.evaluate("JSON.parse(localStorage.getItem('sb-unit-auth-token')).user.id==='A'")
 linked.remove('apple');expected='A';link();linked.append('apple')
 t.goto(home+'auth19.html?code=same-user')
 t.wait_for_function("()=>document.querySelector('#result19').textContent.includes('bağlandı')")
 assert t.evaluate("JSON.parse(localStorage.getItem('sb-unit-auth-token')).user.id==='A'")
 print('Apple link verified by account ID, mismatched return blocked')
 t.goto(home);t.wait_for_timeout(1100)
 t.evaluate("document.getElementById('hp53skip')?.click();hpOpen17('SETTINGS')")
 t.locator('#methods19 summary').click()
 t.locator('#methods19 .auth19 small').first.wait_for()
 assert 'Apple bağlı' in t.locator('#methods19').inner_text()
 assert 'Google bağlı' in t.locator('#methods19').inner_text()
 assert not t.locator('#methods19 .auth19 button').count()
 print('Linked methods in settings OK')
 assert not errors,errors
 b.close()
