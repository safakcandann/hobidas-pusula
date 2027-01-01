(()=>{
'use strict';
let photo='',seq=0,busy=false,stream=null;
const e=document.createElement('div');
e.className='hp54-overlay hp61-ai';e.hidden=true;
e.innerHTML=`<section class="hp54-sheet" role="dialog" aria-modal="true" aria-label="Balığı tanı">
<div class="hp54-row"><h2>Balığı tanı</h2><button class="hp54-close" type="button" aria-label="Kapat">×</button></div>
<div class="lens10">
<video playsinline muted autoplay aria-label="Canlı kamera"></video>
<img hidden alt="Az önce çekilen fotoğraf" class="hp61-preview">
<span class="guide10">Balığın tamamını yandan kadraja al</span>
</div>
<div class="cameraBar10">
<button type="button" class="torch10" aria-pressed="false" hidden>Işık</button>
<button type="button" class="snap10" aria-label="Fotoğraf çek" disabled></button>
<button type="button" class="retry10" hidden>Yeniden çek</button>
<input type="range" aria-label="Yakınlaştır" hidden>
</div>
<div class="decision10" hidden><p>Fotoğraf cihazında kalır. Görünüşüne göre benzer türleri karşılaştır.</p>
<label>Renk, vücut şekli veya tür <input type="search" placeholder="Örn. gümüş, çizgi, levrek"></label>
<p>Bu rehber otomatik teşhis yapmaz. Yenilebilirlik veya av izni için kullanma.</p></div>
<div role="status" aria-live="polite" class="hp61-result"></div></section>`;
document.body.append(e);
const q=s=>e.querySelector(s),video=q('video'),img=q('img'),snap=q('.snap10'),retry=q('.retry10'),torch=q('.torch10'),zoom=q('input[type=range]'),guide=q('.guide10'),decision=q('.decision10'),search=q('input[type=search]'),out=q('.hp61-result');
function update(){
 if(!photo)return;
 const norm=v=>v.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
 const terms=norm(search.value).trim().split(/\s+/);
 const rows=HP6_FISH.filter(r=>terms.every(t=>norm([r[1],r[2],r[6]].join(' ')).includes(t)));
 out.replaceChildren();
 out.textContent=rows.length?rows.length+' tür':'Eşleşme yok. Başka bir özellik dene.';
 for(const [,name,latin,,place,,marks] of rows){
  const item=document.createElement('details'),title=document.createElement('summary');
  title.textContent=name;item.append(title,latin+' · '+marks+' · '+place);out.append(item)
 }
 }
function stop(){
 const old=stream;stream=null;
 if(old)old.getTracks().forEach(t=>t.stop());
 video.srcObject=null;video.onplaying=null;
 torch.hidden=zoom.hidden=true;torch.setAttribute('aria-pressed','false');
 snap.disabled=true
}
function reset(){
 seq++;stop();photo='';busy=false;search.value='';decision.hidden=img.hidden=retry.hidden=true;
 img.removeAttribute('src');retry.disabled=false;video.hidden=guide.hidden=snap.hidden=false;
 out.textContent='';update()
}
let previous;
function close(){reset();e.hidden=true;previous?.focus?.({preventScroll:true});previous=null}
e.addEventListener('keydown',ev=>{
 if(ev.key!=='Tab')return;
 const controls=[...e.querySelectorAll('button:not(:disabled),input:not(:disabled),summary')].filter(x=>x.getClientRects().length);
 const first=controls[0],last=controls.at(-1);
 if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();last?.focus()}
 else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first?.focus()}
});
function issue(text){
 stop();guide.hidden=snap.hidden=true;out.textContent=text;
 retry.textContent='Kamerayı aç';retry.hidden=false
}
async function start(){
 reset();const ticket=seq;
 if(window.hpDevice03){
  video.hidden=guide.hidden=snap.hidden=true;
  const en=document.documentElement.lang==='en';
  out.textContent=en?'Opening camera…':'Kamera açılıyor…';
  let url;
  try{
   const file=await window.hpDevice03.picture(true);
   if(ticket!==seq||e.hidden)return;
   if(!file)return issue(en?'Capture cancelled.':'Çekim iptal edildi.');
   const source=new Image();url=URL.createObjectURL(file);source.src=url;await source.decode();
   if(ticket===seq&&!e.hidden)preview03(source,source.width,source.height)
  }catch(err){if(ticket===seq&&!e.hidden)issue(err.message)}
  finally{if(url)URL.revokeObjectURL(url)}
  return
 }
 out.textContent='Kamera açılıyor…';
 try{
  if(!navigator.mediaDevices?.getUserMedia)return issue('Kamera için uygulamayı HTTPS üzerinden aç.');
  const camera=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}},audio:false});
  if(seq!==ticket||e.hidden||document.hidden){camera.getTracks().forEach(t=>t.stop());return}
  stream=camera;const track=camera.getVideoTracks()[0];
  track.onended=()=>{if(stream===camera)issue('Kamera bağlantısı kesildi.')};
  video.srcObject=camera;video.muted=true;
  await video.play();
  if(seq!==ticket||stream!==camera)return;
  snap.disabled=false;out.textContent='';
  const caps=track.getCapabilities?.()||{};
  torch.hidden=!caps.torch;
  if(caps.zoom&&caps.zoom.max>caps.zoom.min){
   zoom.min=caps.zoom.min;zoom.max=caps.zoom.max;zoom.step=caps.zoom.step||0.1;
   zoom.value=track.getSettings().zoom||caps.zoom.min;zoom.hidden=false
  }
 }catch(err){
  if(ticket!==seq)return;
  issue(err.name==='NotAllowedError'?'Kamera erişimi kapalı. İzin verip tekrar dene.':'Kamera açılamadı. Kamerayı kullanan diğer uygulamaları kapatıp tekrar dene.')
 }
}
async function option(key,value){
 const track=stream?.getVideoTracks()[0];if(!track)return;
 try{await track.applyConstraints({advanced:[{[key]:value}]});if(key==='torch'&&track===stream?.getVideoTracks()[0])torch.setAttribute('aria-pressed',String(value))}
 catch{if(track===stream?.getVideoTracks()[0])out.textContent='Kamera bu ayarı desteklemiyor.'}
}
torch.onclick=()=>option('torch',torch.getAttribute('aria-pressed')!=='true');
zoom.onchange=()=>option('zoom',Number(zoom.value));
snap.onclick=()=>{
 if(!stream||!video.videoWidth||!video.videoHeight)return;
 preview03(video,video.videoWidth,video.videoHeight)
};
function preview03(source,width,height){
 const c=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(width,height));
 c.width=Math.round(width*scale);c.height=Math.round(height*scale);
 try{
  c.getContext('2d').drawImage(source,0,0,c.width,c.height);
  let uri=c.toDataURL('image/jpeg',.82);
  if(uri.length>1799000)uri=c.toDataURL('image/jpeg',.58);
  if(uri.length>1799000||!uri.startsWith('data:image/jpeg;base64,'))throw Error();
  photo=uri.split(',')[1];img.src=uri;stop();
  video.hidden=guide.hidden=snap.hidden=true;img.hidden=retry.hidden=decision.hidden=false;
  retry.textContent='Yeniden çek';out.textContent='';update()
 }catch{out.textContent='Çekim tamamlanamadı. Tekrar dene.'}
};
retry.onclick=start;search.oninput=update;
window.hpFishAI={open(){previous=document.activeElement;window.HPV10?.visit('FISH_AI');e.hidden=false;start();q('.hp54-close').focus()},close};
q('.hp54-close').onclick=close;
e.onclick=x=>{if(x.target===e)close()};
document.addEventListener('keydown',x=>{if(x.key==='Escape'&&!e.hidden)close()});
window.addEventListener('pagehide',close);
document.addEventListener('visibilitychange',()=>{if(!window.hpDevice03&&document.hidden&&!e.hidden&&!photo){seq++;issue('Kamera duraklatıldı.')}});
})();
