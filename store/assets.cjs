// Use the original brand assets and actual local app. Never access the production backend.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
 try{
 fs.mkdirSync('store/output',{recursive:true});
 const p=await browser.newPage({viewport:{width:1024,height:500},serviceWorkers:'block'});
 await p.route('**/*',route=>{
  const u=new URL(route.request().url()),file=u.pathname.slice(1);
  if(u.origin!=='http://localhost'||!/^[a-zA-Z0-9._/-]+$/.test(file)||file.includes('..'))return route.abort();
  const real=path.join('mobile/www',file);
  return fs.existsSync(real)&&fs.statSync(real).isFile()?route.fulfill({path:real}):route.abort()
 });
 const logo=fs.readFileSync('logo-512.png').toString('base64');
 await p.setContent(`<!doctype html><style>*{box-sizing:border-box}body{margin:0;color:#fff;background:radial-gradient(ellipse at 0 100%,#116257,#092636 80%);font:24px Arial;overflow:hidden}main{height:500px;display:flex;align-items:center;gap:46px;padding:70px}img{width:224px;border-radius:52px;background:white;padding:12px}h1{font:700 63px Georgia;margin:16px 0 20px;letter-spacing:-2px}p{color:#aceadc;font-weight:600;letter-spacing:2px;font-size:18px}small{display:block;font-size:25px;line-height:1.5}</style><main><img src="data:image/png;base64,${logo}"><section><p>MERALAR  /  EKİPMAN  /  TOPLULUK</p><h1>Hobidaş Pusulam</h1><small>Avını planla, çantanı hazırla.<br>Deneyimini hobidaşlarınla paylaş.</small></section></main>`);
 await p.screenshot({path:'store/output/play.png'});
 fs.copyFileSync('mobile/ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png','store/output/icon.png');
 for(const [name,width,height] of [['ios',440,956],['android',360,800]]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:3,isMobile:true,serviceWorkers:'block'});
  await page.route('**/*',r=>{
   const u=new URL(r.request().url()),file=u.pathname.slice(1);
   if(u.origin!=='http://localhost'||!/^[\w./-]+$/.test(file)||file.includes('..'))return r.abort();
   const src=path.join('mobile/www',file);
   return fs.existsSync(src)&&fs.statSync(src).isFile()?r.fulfill({path:src}):r.abort()
  });
  await page.addInitScript(()=>{localStorage.setItem('hp.welcome.v1','1');localStorage.setItem('hp999theme','dark')});
  await page.goto('http://localhost/index.html');
  await page.waitForFunction(()=>document.querySelector('#hp53splash')?.hidden,null,{timeout:15000});
  for(const view of ['ACADEMY','GEAR','GUIDE']){
   await page.evaluate(v=>window.hpOpen17(v),view);
   await page.waitForTimeout(900);
   console.log(name,view,await page.evaluate(()=>document.body.innerText.substring(0,110)));
   await page.screenshot({path:'store/output/'+name+'-'+view+'.png'})
  }
  await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
