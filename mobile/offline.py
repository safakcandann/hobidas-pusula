"""Run after npm run sync. No production requests. Chromium test, not a device build."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('TEST_CHROME'))
 for directory in ['ios/App/App/public','android/app/src/main/assets/public']:
  root=base/directory
  page=browser.new_page(viewport={'width':390,'height':844},service_workers='block')
  errors=[]
  def intercept(route):
   url=route.request.url
   if url.startswith('https://localhost/'):
    dest=root/(url.split('localhost/')[1].split('?')[0] or 'index.html')
    if dest.is_file() and dest.resolve().is_relative_to(root.resolve()):
     return route.fulfill(path=dest)
   route.abort()
  page.route('**/*',intercept)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.add_init_script("Object.defineProperty(navigator,'onLine',{value:false})")
  page.goto('https://localhost/')
  page.wait_for_timeout(1200)
  page.evaluate("document.getElementById('hp53skip')?.click()")
  assert page.evaluate("hpRelease.version==='1.0.0' && !!window.supabase && !!window.L && SPOTS_DB.length>=810")
  page.evaluate("hpOpen17('GEAR')")
  page.locator('.offline222').wait_for(timeout=4500)
  page.evaluate("hpOpen17('SETTINGS')")
  page.wait_for_function("!!document.getElementById('transfer23')",timeout=5000)
  assert not errors,errors
  print(directory,'offline start, catalogue and settings OK')
  page.close()
 browser.close()
