// Isolated UI checks. No credentials, network requests or actual device permissions.
const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true});
 try{
 for(const platform of fs.existsSync('mobile/bridge.js')?['android','ios']:['web']){
  const p=await browser.newPage({viewport:{width:375,height:812},serviceWorkers:'block'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message.slice(0,150)));
  await p.route('**/*',r=>{
   const u=new URL(r.request().url()),file=u.pathname.slice(1);
   if(u.origin!=='http://localhost'||!/^[-\w.]+\.(js|css|png|json|html|webmanifest)$/.test(file)||!fs.existsSync(file))return r.abort();
   return r.fulfill({path:file})
  });
  await p.addInitScript(name=>{
   localStorage.hp999theme||='dark';
  },platform);
  await p.route('http://localhost/index.html',r=>{
   let html=fs.readFileSync('index.html','utf8');
   if(platform!=='web')html=html.replace('<html ', '<html data-native="'+platform+'" ');
   return r.fulfill({contentType:'text/html',body:html})
  });
  await p.goto('http://localhost/index.html');
  if(platform==='web'){
   const check=async(dark,lamp=false)=>{
    await p.waitForFunction(d=>document.documentElement.dataset.theme23===d,dark?'dark':'light',{timeout:3000});
    const state=await p.evaluate(()=>{
     const root=document.documentElement;
     const colors=['body','#hp53home','.hp53-nav','body>header'].map(s=>getComputedStyle(document.querySelector(s)).backgroundColor);
     return [root.classList.contains('night999'),root.classList.contains('dim13'),getComputedStyle(root).colorScheme,document.querySelector('#lamp23').textContent,colors]
    });
    console.log('Theme check',state);
    assert.deepEqual(state.slice(0,4),[dark,lamp,dark?'dark':'light',dark?'Normal':'Gece']);
    for(const c of state[4])assert.ok(dark?parseInt(c.slice(4))<65:parseInt(c.slice(4))>220,c)
   };
   const toggle=()=>p.evaluate(()=>document.querySelector('#lamp23').click());
   await p.emulateMedia({colorScheme:'dark'});
   await check(true);await toggle();await check(false);await toggle();await check(true,true);
   await p.evaluate(()=>window.hpOpen17('SETTINGS'));
   const select=mode=>p.locator('.modesV10 [data-mode="'+mode+'"]').click({timeout:3500});
   await select('light');await check(false);
   await p.evaluate(()=>localStorage.hp4_dim13='true');
   await p.reload();await check(false);
   await p.evaluate(()=>window.hpOpen17('SETTINGS'));
   await select('system');await check(true);
   await p.emulateMedia({colorScheme:'light'});await check(false);
   await select('dark');await check(true);
  }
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
  // Check small-screen contrast with both dark palettes, including the fishing lamp.
  const samples=await p.evaluate(()=>{
   const result=[];
   const L=rgb=>rgb.match(/[\d.]+/g).slice(0,3).map(x=>x/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
   const block=document.createElement('div');
   block.innerHTML='<div id="hp56inventory"><article class="hp91-inv-card"><div class="hp91-inv-main"><span class="hp91-qty">1 adet</span></div></article></div>';
   document.querySelector('#v4module').prepend(block);
   const place=document.createElement('div');
   place.innerHTML='<section id="fit995"><div class="head15"><div class="ring15" style="--arc:320deg"><strong>89<small>/100</small></strong></div></div><p class="when15">09:00</p></section>';
   document.getElementById('pusulaView').prepend(place);
   const chat=document.createElement('dialog');chat.className='pub-dialog';
   chat.innerHTML='<div class="pub-body"><button class="mini96"><span class="pub-avatar">F</span></button><div class="chatLog96"><div class="bubble96">A</div><div class="bubble96 mine96">B</div></div></div>';
   document.body.append(chat);
   for(const lamp of [false,true]){
    document.documentElement.classList.toggle('dim13',lamp);
    for(const selector of ['.hp91-qty','.ring15 strong','.ring15 small','.when15','.mini96 .pub-avatar','.bubble96','.mine96','.hp8-plan .hp9-origin','.modesV10 [aria-pressed=true]']){
     const node=document.querySelector(selector);
     if(!node)throw Error(selector);
     const s=getComputedStyle(node);
     const [low,high]=[L(s.color),L(s.backgroundColor)].sort((a,b)=>a-b);
     result.push([selector,s.color,s.backgroundColor,((high+.05)/(low+.05)).toFixed(2)]);
    }
   }
   return result
  });
  console.log('Contrast',samples);
  for(const [name,fg,bg,ratio] of samples)assert(Number(ratio)>=4.5&&bg!=='rgba(0, 0, 0, 0)',name+' '+fg+' '+bg);
  // Exercise the real sign-in UI with an isolated auth client, no production accounts.
  await p.route('**/public-social.js*',route=>{
   const fake=`window.hpPushClient={
    auth:{onAuthStateChange(cb){(window.listeners24??=[]).push(cb);window.testSession=(...args)=>window.listeners24.forEach(fn=>fn(...args))},async getSession(){
     return {data:{session:localStorage.mockExisting?{user:{id:'local'}}:window.testAccount||null}}},async signInWithPassword(){window.mockLogin=true;return {data:{}}},async signUp(){window.mockRegister=true;return {data:{}}}},
    rpc:()=>Promise.resolve({data:[]}),
    from:name=>new Proxy({}, {get(t,k,r){
     if(k==='data')return [];if(k==='maybeSingle')return async()=>({data:name==='hp_public_profiles'&&localStorage.mockExisting?{owner:'local',name:'Eski'}:null,error:null});
     if(k==='upsert'&&name==='hp_onboarding24')return async v=>{window.privateRow=v;return {error:null}};
     if(k==='insert'&&name==='hp_public_profiles')return v=>{window.publicRow=v;return r};
     if(k==='single')return async()=>({data:window.publicRow,error:null});
     return k==='then'?undefined:()=>r}})
   };\n`;
   return route.fulfill({contentType:'application/javascript',body:fake+fs.readFileSync('public-social.js','utf8')})
  });
  await p.reload();
  const tour=p.locator('#tour24[open]');
  await tour.waitFor({state:'visible',timeout:10000});
  await p.screenshot({path:'/tmp/'+platform+'-tour.png'});
  await tour.locator('.next24').click();await tour.locator('.back24').click();
  assert.equal(await tour.locator('h2').innerText(),'Meranı keşfet');
  for(let i=0;i<3;i++)await tour.locator('.next24').click();
  const modal=p.locator('dialog.welcome24[open]');
  await modal.waitFor({state:'visible',timeout:7500});
  assert.equal(await modal.locator('.authModes24 button').count(),2);
  assert.equal(await modal.locator('input[type=password]').getAttribute('autocomplete'),'current-password');
  await modal.locator('input[type=email]').fill('ui-test@example.invalid');
  await modal.locator('.authModes24 button').last().click();
  assert.equal(await modal.locator('input[type=email]').inputValue(),'ui-test@example.invalid');
  assert.equal(await modal.locator('input[type=password]').getAttribute('autocomplete'),'new-password');
  await modal.locator('input[type=password]').fill('example-only-1234');
  await modal.locator('button[type=submit]').click();
  assert.equal(await p.evaluate(()=>Boolean(window.mockRegister)),false);
  await modal.locator("input[name=ageTerms]").check();
  await modal.locator("button[type=submit]").click();
  await p.waitForFunction(()=>window.mockRegister,null,{timeout:3000});
  await modal.locator('.authModes24 button').first().click();
  await modal.locator('input[type=password]').fill('example-only-1234');
  await modal.locator('button[type=submit]').click();
  await p.waitForFunction(()=>window.mockLogin,null,{timeout:3000});
  await modal.locator('.guest24').click();
  await p.reload();
  await p.waitForFunction(()=>document.querySelector('#hp53splash').hidden);
  assert.equal(await modal.count(),0);
  assert.equal(await tour.count(),0);
  for(const provider of ['apple','google','email']){
   await p.evaluate(provider=>{
    window.privateRow=window.publicRow=null;
    window.testAccount={user:{id:provider,app_metadata:{provider}}};
    window.testSession('SIGNED_IN',window.testAccount)
   },provider);
   const profile=p.locator('#profile24[open]');
   await profile.waitFor({timeout:6000});
   await profile.locator('input[name=age]:enabled').waitFor();
   if(provider==='apple')await p.screenshot({path:'/tmp/'+platform+'-details.png'});
   await profile.locator('[name=nickname]').fill('Mavi');
   await profile.locator('[name=age]').fill('15');
   await profile.locator('[name=visible]').check();
   await profile.locator('button[type=submit]').click();
   assert.equal(await p.evaluate(()=>window.privateRow),null);
   await profile.locator('[name=age]').fill('22');
   if(provider==='apple'){
    await profile.locator('[name=phone]').fill('0555 000 00 00');
    await profile.locator('[name=source]').selectOption('instagram')
   }
   await profile.locator('button[type=submit]').click();
   await profile.waitFor({state:'detached',timeout:5000});
   assert.deepEqual(await p.evaluate(()=>window.publicRow),{owner:provider,name:'Mavi'});
   assert.deepEqual(await p.evaluate(()=>window.privateRow),{owner:provider,age_at_signup:22,contact_phone:provider==='apple'?'+905550000000':null,discovery:provider==='apple'?'instagram':null});
   await p.evaluate(()=>{window.testAccount=null;window.testSession('SIGNED_OUT',null)});
   await p.waitForTimeout(100);
  }
  await p.evaluate(()=>{localStorage.removeItem('hp.welcome.v1');localStorage.mockExisting='1'});
  await p.reload();
  await p.waitForFunction(()=>document.querySelector('#hp53splash').hidden);
  assert.equal(await modal.count(),0);
  assert.equal(await p.evaluate(()=>localStorage.getItem('hp.welcome.v1')),'1');
  assert.equal(await p.locator('#tour24,#profile24').count(),0);
  await p.evaluate(()=>window.hpOpen17('SETTINGS'));
  const replay=p.locator('details.settingsV10').filter({hasText:'Tanıtım ve özel bilgiler'});
  await replay.locator('summary').click({timeout:5000});
  await replay.getByText('Tanıtımı tekrar izle').click({timeout:5000});
  await tour.locator('.skip24').click({timeout:5000});
  assert.equal(await modal.count(),0);
  await replay.getByText('Bilgilerimi düzenle').click({timeout:5000});
  await p.locator('#profile24 input[name=age]:enabled').waitFor({timeout:5000});
  assert.equal(await p.locator('#profile24 input[name=nickname]').count(),0);
  await p.locator('#profile24 .skip24').click();
  console.log(platform,'Apple Google email privacy, first launch, sign-up, sign-in, guest and session checks passed');
  assert.deepEqual(errors,[]);await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
