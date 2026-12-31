// Isolated UI checks. No credentials, network requests or actual device permissions.
const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 for(const platform of fs.existsSync('mobile/bridge.js')?['android','ios']:['web']){
  const p=await browser.newPage({viewport:{width:375,height:812},serviceWorkers:'block'});
  p.on('pageerror',e=>console.error(e.message.slice(0,150)));
  await p.route('**/*',r=>{
   const u=new URL(r.request().url()),file=u.pathname.slice(1);
   if(u.origin!=='http://localhost'||!/^[-\w.]+\.(js|css|png|json|html|webmanifest)$/.test(file)||!fs.existsSync(file))return r.abort();
   return r.fulfill({path:file})
  });
  await p.addInitScript(name=>{
   localStorage.hp999theme='dark';
  },platform);
  await p.route('http://localhost/index.html',r=>{
   let html=fs.readFileSync('index.html','utf8');
   if(platform!=='web')html=html.replace('<html ', '<html data-native="'+platform+'" ');
   return r.fulfill({contentType:'text/html',body:html})
  });
  await p.goto('http://localhost/index.html');
  const report=await p.evaluate(platform=>{
   if(platform!=='web'){
    window.hpPermissions23=async()=>({camera:'granted',location:'denied',display:'prompt'});
    window.hpTouchMobile=()=>{};
    window.hpBeta04=()=>{const s=document.createElement('section');s.className='v4card beta04';s.innerHTML='<h3>Av hatırlatıcısı</h3><p id="hpPushStatus"></p><h3>Saha kayıtları</h3><p id="connection05"></p>';return s};
   }
   window.hpOpen17('SETTINGS');
   const root=document.querySelector('#v4module');
   return [document.documentElement.dataset.native||'web',root.innerText.slice(0,600),[...root.querySelectorAll(':scope > details > summary')].map(n=>n.textContent)]
  },platform);
  console.log(platform,report);
  assert.equal(report[0],platform);
  const device=p.locator('details.device23');
  await device.locator('summary').click({timeout:5000});
  await p.waitForFunction(()=>document.querySelector('.status23')?.innerText.length>4,null,{timeout:3500});
  const status=await device.innerText();
  assert.match(status,platform==='web'?/Çevrimdışı arayüz/:/Kamera/);
  assert.equal(await p.locator('[onclick*="hpCheckUpdate"]').count(),platform==='web'?1:0);
  assert.equal(await p.locator('#center221').count(),1);
  assert.equal(await p.locator('#backup15').count(),1);
  for(const mode of ['light','system','dark']){
   await p.locator('.modesV10 [data-mode="'+mode+'"]').click({timeout:3500});
   assert.equal(await p.locator('.modesV10 [aria-pressed=true]').getAttribute('data-mode'),mode)
  }
  const styles=await p.evaluate(()=>{
   const color=s=>getComputedStyle(document.querySelector(s)).backgroundColor;
   return ['.modesV10 [aria-pressed=true]','.modesV10 [aria-pressed=false]'].map(color);
  });
  console.log('Theme states',styles);assert.notEqual(...styles);
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
